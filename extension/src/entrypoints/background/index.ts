/**
 * The Bridge: Background Service Worker
 * Handles the communication bridge between the popup UI, content script, and the server.
 * Now runs a continuous multimodal agentic loop.
 */
import { browser } from 'wxt/browser';
import * as ort from 'onnxruntime-web';
import { generateSessionId, SessionLogger, AgentSession } from '../../utils/sessionLogger';
import { detectUIElements, getUIStatus, checkModelAvailability } from '../../utils/onnxEngine';
import { getOcrStatus, checkOcrAvailability } from '../../utils/ocrEngine';
import {
  shouldBlockTypeAfterSubmission,
  submittedFieldKeyFromHistory,
  fingerprintDom,
  retryDelayMs,
  isSingleSubmitRequested,
  detectLanguageConstraint,
  shouldBlockSingleAction,
  isSubmitButtonTarget,
  hasExecutedSubmitAction,
} from '../../utils/agentGuards';
import {
  dispatchCdpClick,
  dispatchCdpType,
  dispatchCdpCodeEditorSet,
  dispatchCdpClearSelection,
  isCdpSupported,
  detachCdp,
  waitForCdpNetworkIdle,
} from '../../utils/cdpDispatcher';
import { SessionTabRegistry, CompactTabPayload } from '../../utils/tabManager';

// ONNX Runtime Web configuration: single-threaded WASM fallback,
// safe for MV3 service workers where SharedArrayBuffer is unavailable.
ort.env.wasm.numThreads = 1;

console.log('🛰 Background script initialized');

const SERVER_URL = 'http://localhost:3000/api/step';
const VERIFY_URL = 'http://localhost:3000/api/verify-task-completion';
const SECRET_PASSWORD = '141207';
const INITIAL_MAX_STEPS = 40;
const MAX_CEILING_STEPS = 75;
const EXTENSION_STEP_INCREMENT = 15;
// Reduced from 2500ms: fixed inter-step idle was the single largest
// contributor to complex-task wall time.
const STEP_DELAY_MS = 1200;

let stopRequested = false;

console.log('🌐 SERVER_URL:', SERVER_URL);

/**
 * PHASE 1 — Telemetry Engine (Mission Control Dashboard)
 * In-memory state polled by the dashboard via `{ type: 'GET_TELEMETRY' }`.
 * Uses only standard Web APIs — no native OS APIs, no extra permissions.
 */
export type LoopStatus = 'Idle' | 'Scanning' | 'Redacting' | 'Thinking' | 'Executing';

export interface TelemetryData {
  /** Total number of requests sent to the 9router. */
  apiCalls: number;
  /** Accumulated size (in KB) of masked DOM + base64 images sent. */
  totalPayloadSent: number;
  /** Time taken (in ms) for the last server round-trip. */
  lastLatency: number;
  /** Current agentic-loop state. */
  loopStatus: LoopStatus;
}

const telemetryData: TelemetryData = {
  apiCalls: 0,
  totalPayloadSent: 0,
  lastLatency: 0,
  loopStatus: 'Idle',
};

/**
 * PHASE 5 — Local Model Runtime Status.
 * Tracks the live/degraded status of each on-device model plus the last
 * inference latency. Polled by the dashboard via GET_MODEL_STATUS.
 */
export interface ModelStatusData {
  ui: 'live' | 'degraded';
  face: 'live' | 'degraded';
  ocr: 'live' | 'degraded';
  lastInferenceMs: number;
}

let lastInferenceMs = 0;

const modelStatus: ModelStatusData = {
  ui: 'degraded',
  face: 'degraded',
  ocr: 'degraded',
  lastInferenceMs: 0,
};

/** Whether model files have been checked at least once. */
let modelAvailabilityChecked = false;

/**
 * Check if the MediaPipe face_landmarker.task file exists.
 * Uses GET with Range header instead of HEAD because Chrome MV3 service
 * workers block HEAD requests to browser.runtime.getURL() resources.
 */
async function checkFaceModelAvailability(): Promise<boolean> {
  const url = browser.runtime.getURL('/mediapipe/face_landmarker.task');
  console.log('[background] Checking Face model:', url);
  try {
    const res = await fetch(url, { method: 'GET', headers: { Range: 'bytes=0-0' } });
    console.log('[background] Face model response status:', res.status);
    return res.ok || res.status === 206;
  } catch (error) {
    console.warn('[background] Face availability check failed:', error instanceof Error ? error.message : error);
    return false;
  }
}

/**
 * Refresh modelStatus from the engines AND from lightweight file-availability
 * checks. File presence => 'live' even before a session is created, so the
 * dashboard shows the true state at idle.
 */
function refreshModelStatus(): ModelStatusData {
  modelStatus.ui = getUIStatus();
  modelStatus.ocr = getOcrStatus();
  // face status is set by the content script; default degraded here.
  modelStatus.lastInferenceMs = lastInferenceMs;
  return modelStatus;
}

/**
 * Run a one-time lightweight availability check for all three model files.
 * Updates modelStatus in-place so the dashboard can show 'live' at idle.
 * Safe to call repeatedly — only runs until first success.
 */
async function runModelAvailabilityCheck(): Promise<void> {
  console.log('[background] Running model availability checks...');
  try {
    const [uiOk, faceOk, ocrOk] = await Promise.all([
      checkModelAvailability(),
      checkFaceModelAvailability(),
      checkOcrAvailability(),
    ]);
    // Only flip to 'live' if file exists; never override an active session.
    if (uiOk) modelStatus.ui = 'live';
    if (faceOk) modelStatus.face = 'live';
    if (ocrOk) modelStatus.ocr = 'live';
    modelAvailabilityChecked = true;
    console.log('[background] Results - UI:', uiOk, 'Face:', faceOk, 'OCR:', ocrOk);
    console.log('[background] modelStatus after check:', JSON.stringify(modelStatus));
  } catch (error) {
    console.warn('[background] Availability check error:', error instanceof Error ? error.message : error);
  }
}

function setLoopStatus(status: LoopStatus): void {
  telemetryData.loopStatus = status;
}

/**
 * Accumulate outbound payload size in KB.
 * maskedDom is a UTF-16 JS string (~1 byte/char for ASCII payloads) and
 * redactedImage is raw base64 — summing char length / 1024 is the standard
 * lightweight client-side approximation (no OS APIs needed).
 */
function trackPayloadSent(maskedDom: string, redactedImage: string): void {
  const chars = (maskedDom?.length ?? 0) + (redactedImage?.length ?? 0);
  telemetryData.totalPayloadSent += chars / 1024;
}

/**
 * Sleep helper for introducing a delay between agent steps
 */
async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Safe wrapper for browser.runtime.sendMessage — catches errors when the
 * popup/dashboard is closed and no listener exists.
 */
function safeSendMessage(message: unknown): void {
  try {
    browser.runtime.sendMessage(message);
  } catch (error) {
    console.warn('Failed to send runtime message (popup may be closed):', error instanceof Error ? error.message : error);
  }
}

/**
 * Structured task envelope: deterministic upscaling of the user's plain-English
 * task (target site, entities, budgets, ratings, urls) built client-side at zero
 * cost. The server turns this into a full Enhanced Brief (via one VLM call on
 * step 1, cached per session) that all later steps reason from.
 */
export interface TaskEnvelope {
  raw: string;
  targetUrl: string | null;
  mode: 'shopping' | 'workflow' | 'info' | 'coding' | 'formfill';
  entities: string[];
  budgets: string[];
  ratings: string[];
  urls: string[];
}

export function buildTaskEnvelope(task: string, targetUrl?: string | null): TaskEnvelope {
  const raw = task || '';
  const entities: string[] = [];
  const quoted = raw.match(/"[^"]{2,80}"|'[^']{2,80}'/g) || [];
  for (const q of quoted.slice(0, 6)) {
    entities.push(q.replace(/^["']|["']$/g, '').trim());
  }
  const budgets = raw.match(/(?:under|below|within|budget|max(?:imum)?|up to|less than)\s*[₹$]?\s?[\d,]+(?:\.\d+)?/gi) || [];
  const ratings = raw.match(/rating\s*[>≥]\s*[\d.]+|[\d.]+\s*stars?(?:\s*&\s*up)?/gi) || [];
  const urls = raw.match(/https?:\/\/[^\s"']+|(?:www\.)[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/[^\s"']*)?/gi) || [];
  return {
    raw,
    targetUrl: targetUrl || null,
    mode: detectTaskMode(raw),
    entities: entities.slice(0, 6),
    budgets: budgets.slice(0, 4),
    ratings: ratings.slice(0, 4),
    urls: urls.slice(0, 4),
  };
}

/**
 * Sends a POST request to the server with the task, masked DOM, and redacted screenshot
 */
async function callServer(
  task: string,
  maskedDom: string,
  redactedImage: string = '',
  redaction_legend: Array<{ id: string; type: string; bbox: number[] }> = [],
  scratchpad: unknown = null,
  sessionId?: string,
  step?: number,
  rawImage?: string,
  subTasks?: string[],
  actionHistory?: Array<{ action: string; target?: string; value?: string; effect?: string }>,
  vlmImage?: string,
  taskEnvelope?: TaskEnvelope | null,
  openTabs?: CompactTabPayload[]
) {
  console.log('🌐 Sending request to:', SERVER_URL);
  // Retry policy: transient failures (network errors, timeouts, 429, 5xx)
  // are retried with 1s/2s/4s backoff (max 3 attempts). Permanent failures
  // (401 auth, 413 payload) throw immediately. A 400 PII-firewall rejection
  // is NON-FATAL: the loop continues with a verification hold instead of
  // aborting the whole run.
  const MAX_ATTEMPTS = 3;
  let attempt = 0;
  for (;;) {
    attempt++;
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 90_000);

      const response = await fetch(SERVER_URL, {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
          'x-secret-password': SECRET_PASSWORD,
        },
        body: JSON.stringify({
          task,
          maskedDom,
          redactedImage,
          redaction_legend,
          scratchpad,
          sessionId,
          step,
          vlmImage: vlmImage || redactedImage,
          subTasks,
          actionHistory,
          taskEnvelope,
          openTabs,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        let errorDetail = `Server responded with status ${response.status}`;
        try {
          const errorJson = await response.json();
          if (errorJson && errorJson.error) {
            errorDetail = `${errorDetail}: ${errorJson.error}`;
          }
        } catch {
          // ignore parse error on error response
        }
        if (response.status === 400 && /UNSANITIZED_PAYLOAD_REJECTED/.test(errorDetail)) {
          console.warn(`⚠ Server PII firewall rejected step payload — continuing with verification hold (${errorDetail})`);
          safeSendMessage({
            type: 'LOG_UPDATE',
            payload: `⚠ Privacy firewall flagged this step's payload — holding and re-observing instead of aborting.`,
          });
          return {
            action: 'wait',
            thought: `Payload blocked by server PII firewall (${errorDetail}). Holding for re-observation.`,
            summary: '',
          };
        }
        const retryableStatus = response.status === 429 || response.status >= 500;
        if (retryableStatus && attempt < MAX_ATTEMPTS) {
          const delay = retryDelayMs(attempt);
          console.warn(`⏳ Server status ${response.status} (attempt ${attempt}/${MAX_ATTEMPTS}) — retrying in ${delay}ms...`);
          await sleep(delay);
          continue;
        }
        throw new Error(errorDetail);
      }

      return response.json();
    } catch (error) {
      const errorName = error instanceof Error ? error.name : 'Unknown';
      const errorMessage = error instanceof Error ? error.message : String(error);
      const alreadyStatusError = /Server responded with status/.test(errorMessage);
      const isNetworkError = !alreadyStatusError;
      if (isNetworkError && attempt < MAX_ATTEMPTS) {
        const delay = retryDelayMs(attempt);
        console.warn(`⏳ Network error (${errorName}: ${errorMessage}) attempt ${attempt}/${MAX_ATTEMPTS} — retrying in ${delay}ms...`);
        await sleep(delay);
        continue;
      }
      const httpStatus = error instanceof Error && error.message.match(/status (\d+)/)
        ? RegExp.$1
        : 'N/A';
      console.error(`❌ SERVER ERROR — name: ${errorName}, message: ${errorMessage}, httpStatus: ${httpStatus}`);
      throw error;
    }
  }
}

/**
 * Local UI Vision via ONNX Runtime Web.
 * Delegates to onnxEngine.detectUIElements which loads ui_detector.onnx
 * from the extension's public directory (browser.runtime.getURL) and runs
 * full YOLOv8 inference (preprocess -> session.run -> postprocess/NMS).
 *
 * Graceful degradation: if ui_detector.onnx is absent, onnxEngine returns
 * [] and status flips to 'degraded'. The agentic loop continues unaffected.
 */
export async function runLocalUIVision(base64Image: string): Promise<any> {
  try {
    const elements = await detectUIElements(base64Image);
    return elements;
  } catch (error) {
    // onnxEngine internally sets status='degraded' and returns [] on failure.
    // This catch is a final safety net so the agentic loop never crashes.
    console.warn('Local UI vision degraded:', error instanceof Error ? error.message : error);
    return [];
  }
}

/**
 * Checks if a tab's URL is restricted by Chrome MV3 security (e.g. chrome://, about:, extension://).
 */
export function isRestrictedUrl(url: string | undefined | null): boolean {
  if (!url) return true;
  return (
    url.startsWith('chrome://') ||
    url.startsWith('chrome-extension://') ||
    url.startsWith('edge://') ||
    url.startsWith('about:') ||
    url.includes('chromewebstore.google.com') ||
    url.includes('chrome.google.com/webstore')
  );
}

/**
 * Ensures the content script is injected into the given tab.
 * In MV3, manifest-declared content scripts are only auto-injected on new
 * page loads — existing tabs need programmatic injection.
 * Returns true if the content script is ready, false otherwise.
 */
async function ensureContentScriptInjected(tabId: number, maxRetries = 3): Promise<boolean> {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      // Ping the content script — if it responds, it's already loaded.
      const response = await browser.tabs.sendMessage(tabId, { type: 'PING' });
      if (response && response.success) {
        return true;
      }
    } catch {
      // Content script not ready yet.
    }

    try {
      // Programmatically inject the content script via the scripting API.
      await browser.scripting.executeScript({
        target: { tabId },
        files: ['content-scripts/content.js'],
      });
    } catch {
      // Tab may be busy or reloading
    }

    await sleep(250);
  }

  try {
    const response = await browser.tabs.sendMessage(tabId, { type: 'PING' });
    return !!(response && response.success);
  } catch {
    return false;
  }
}

/**
 * Robustly waits for a tab to finish navigating and ensures its content script is ready.
 */
async function waitForTabReady(tabId: number, timeoutMs = 4000): Promise<boolean> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const tab = await browser.tabs.get(tabId);
      if (tab.status === 'complete') {
        break;
      }
    } catch {
      // tab might be transitioning
    }
    await sleep(250);
  }

  return await ensureContentScriptInjected(tabId, 2);
}

/**
 * Resolves element IDs (e.g. agent-14) or selectors to human-friendly product/button titles
 * using the current masked DOM representation so the HUD and console show readable targets.
 */
function getHumanReadableTarget(
  idOrSelector: string | undefined,
  maskedText: string,
  action: string,
  value?: string
): string {
  if (action === 'back') return 'Search Results Catalog';
  if (action === 'scroll') return value === 'up' ? 'Scroll Up' : 'Scroll Down Page';
  if (action === 'done') return 'Mission Accomplished';
  if (action === 'select' || action === 'choose') {
    if (value && typeof value === 'string') {
      return `"${value.trim()}" in dropdown (${idOrSelector || 'select'})`;
    }
  }
  if (!idOrSelector) return 'Active Page';

  if (typeof idOrSelector === 'string') {
    const rawId = idOrSelector.replace(/^#/, '');
    if (rawId.startsWith('agent-')) {
      const escapedId = rawId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      // 1. Match inner text inside element: [agent-X] <tag...>Text</tag>
      const textRegex = new RegExp(`\\[${escapedId}\\][^\n<]*<([a-zA-Z0-9]+)[^>]*>([^<\n\r]{2,80})`, 'i');
      const textMatch = maskedText.match(textRegex);
      if (textMatch && textMatch[2]?.trim()) {
        const cleaned = textMatch[2].trim().replace(/\s+/g, ' ');
        if (cleaned.length > 0 && !cleaned.startsWith('<')) {
          return cleaned.length > 45 ? `"${cleaned.slice(0, 42)}..."` : `"${cleaned}"`;
        }
      }

      // 2. Match placeholder or aria-label or title
      const attrRegex = new RegExp(`\\[${escapedId}\\][^\n]*?(?:placeholder|aria-label|title)="([^"\r\n]{2,60})"`, 'i');
      const attrMatch = maskedText.match(attrRegex);
      if (attrMatch && attrMatch[1]?.trim()) {
        const val = attrMatch[1].trim();
        return val.length > 45 ? `"${val.slice(0, 42)}..."` : `"${val}"`;
      }
      return `#${rawId}`;
    }
  }

  return idOrSelector;
}

export function detectTaskMode(task: string): 'shopping' | 'workflow' | 'info' | 'coding' | 'formfill' {
  const lower = task.toLowerCase();

  // Coding assessments first — words like "submit" would otherwise route these
  // into workflow mode, whose completion guards know nothing about code.
  const codingKeywords = [
    'leetcode', 'hackerrank', 'codechef', 'hackerearth', 'codeforces', 'geeksforgeeks',
    'palindrome', 'two sum', 'test case', 'testcase', 'sample input', 'run code', 'run the code',
    'submit solution', 'submit code', 'coding problem', 'coding test', 'mock test',
    'solve in python', 'solve in java', 'constraints:', 'in python', 'only in python',
    'answer in python', 'code on screen',
  ];
  if (codingKeywords.some((kw) => lower.includes(kw))) {
    return 'coding';
  }

  // Exam / quiz / assignment form-fill — before shopping/workflow so
  // multi-field answer tasks get per-field milestones, not single-post gates.
  const examKeywords = [
    'exam', 'quiz', 'question paper', 'test paper', 'assignment', 'answer sheet',
    'write the answer', 'write your answer', 'write an answer', 'write answers',
    'answer the question', 'answer all', 'answer each', 'response field', 'essay',
  ];
  if (examKeywords.some((kw) => lower.includes(kw))) {
    return 'formfill';
  }

  const shoppingDomains = ['amazon.', 'flipkart.', 'myntra.', 'walmart.', 'ebay.', 'bestbuy.', 'aliexpress.', 'target.', 'ajio.', 'meesho.'];
  const hasShoppingDomain = shoppingDomains.some((d) => lower.includes(d));
  const shoppingKeywords = [
    'under ₹', 'under rs', 'under $', 'buy ', 'purchase', 'shoes', 'smartphone', 'phone under',
    'laptop under', 'cheapest', 'best price', 'discount', 'rating >', 'stars & up', 'add to cart'
  ];
  const hasShoppingKeyword = shoppingKeywords.some((kw) => lower.includes(kw));

  const workflowKeywords = [
    'linkedin', 'twitter', 'x.com', 'tweet', 'mail.', 'gmail', 'outlook', 'hostinger',
    'send email', 'send an email', 'compose', 'draft email', 'write email',
    'google sheet', 'google doc', 'sheets.new', 'docs.new', 'notion', 'spreadsheet',
    'post on', 'create post', 'write post', 'write a post', 'share a post', 'publish', 'submit form', 'fill form',
    'sign up', 'register', 'apply now', 'create an account', 'new sheet', 'new doc',
    'reply to', 'comment on', 'send message', 'direct message', 'shortlist', 'participate'
  ];
  const hasWorkflowKeyword = workflowKeywords.some((kw) => lowerTaskMatch(lower, workflowKeywords));

  const infoKeywords = [
    'sih', 'problem statement', 'research', 'search for', 'find details', 'gather details',
    'scrape', 'extract', 'list all', 'find information', 'wikipedia', 'news', 'articles',
    'bulletin', 'portal', 'results for', 'look up', 'lookup', 'what is', 'who is'
  ];
  const hasInfoKeyword = infoKeywords.some((kw) => lowerTaskMatch(lower, infoKeywords));

  function lowerTaskMatch(text: string, list: string[]): boolean {
    return list.some((k) => text.includes(k));
  }

  if (hasShoppingDomain || (hasShoppingKeyword && !hasWorkflowKeyword)) {
    return 'shopping';
  }
  if (hasWorkflowKeyword) {
    return 'workflow';
  }
  if (hasInfoKeyword) {
    return 'info';
  }
  return 'workflow';
}

/**
 * Resolves direct website destination URL from task when starting from a search engine or blank tab
 */
export function resolveTargetUrlFromTask(task: string, currentUrl?: string): string | null {
  const lower = task.toLowerCase();
  const current = (currentUrl || '').toLowerCase();

  const domainMap: Array<{ triggers: string[]; url: string; hostMatch: string }> = [
    { triggers: ['linkedin.com', 'linkedin'], url: 'https://www.linkedin.com', hostMatch: 'linkedin.com' },
    { triggers: ['twitter.com', 'x.com', 'twitter'], url: 'https://twitter.com', hostMatch: 'x.com' },
    { triggers: ['github.com', 'github'], url: 'https://github.com', hostMatch: 'github.com' },
    { triggers: ['amazon.in', 'amazon.com', 'amazon'], url: 'https://www.amazon.in', hostMatch: 'amazon.' },
    { triggers: ['flipkart.com', 'flipkart'], url: 'https://www.flipkart.com', hostMatch: 'flipkart.com' },
    { triggers: ['gmail.com', 'gmail', 'mail.google.com'], url: 'https://mail.google.com', hostMatch: 'mail.google.com' },
    { triggers: ['sih.gov.in', 'sih portal', 'sih'], url: 'https://sih.gov.in', hostMatch: 'sih.gov.in' },
    { triggers: ['bhuvan.nrsc.gov.in', 'isro bhuvan', 'bhuvan thematic', 'bhuvan'], url: 'https://bhuvan.nrsc.gov.in', hostMatch: 'bhuvan' },
    { triggers: ['bhoonidhi.nrsc.gov.in', 'bhoonidhi'], url: 'https://bhoonidhi.nrsc.gov.in', hostMatch: 'bhoonidhi' },
    { triggers: ['mosdac.gov.in', 'mosdac'], url: 'https://www.mosdac.gov.in', hostMatch: 'mosdac' },
    { triggers: ['vedas.sac.gov.in', 'vedas'], url: 'https://vedas.sac.gov.in', hostMatch: 'vedas' },
    { triggers: ['isro.gov.in', 'isro portal', 'isro website'], url: 'https://www.isro.gov.in', hostMatch: 'isro.gov.in' },
    { triggers: ['leetcode.com', 'leetcode'], url: 'https://leetcode.com', hostMatch: 'leetcode.com' },
    { triggers: ['hackerrank.com', 'hackerrank'], url: 'https://www.hackerrank.com', hostMatch: 'hackerrank.com' },
    { triggers: ['youtube.com', 'youtube'], url: 'https://www.youtube.com', hostMatch: 'youtube.com' },
    { triggers: ['reddit.com', 'reddit'], url: 'https://www.reddit.com', hostMatch: 'reddit.com' },
  ];

  const navIntent = /^(?:go to|open|navigate to|visit|browse to|launch)\s+/i.test(lower);

  const isSearchOrBlank =
    !current ||
    current.includes('google.com') ||
    current.includes('google.co') ||
    current.includes('bing.com') ||
    current.includes('duckduckgo.com') ||
    current.includes('newtab') ||
    current.includes('chrome://') ||
    current === 'about:blank';

  for (const entry of domainMap) {
    const matched = entry.triggers.some((t) => lower.includes(t));
    if (matched) {
      if (current.includes(entry.hostMatch)) {
        return null; // already on this domain!
      }
      if (navIntent || isSearchOrBlank) {
        return entry.url;
      }
    }
  }

  // Explicit URL match (e.g. "go to example.com" or "open https://example.com" or starting from search/blank)
  const explicitUrlMatch = lower.match(/\b(?:https?:\/\/)?([a-z0-9-]+\.[a-z]{2,}(?:\/[^\s]*)?)\b/i);
  if (explicitUrlMatch && (navIntent || isSearchOrBlank)) {
    const raw = explicitUrlMatch[0];
    return raw.startsWith('http') ? raw : `https://${raw}`;
  }

  return null;
}

export interface ScratchpadStats {
  evaluatedCount: number;
  rejectedCount: number;
  matchedCount: number;
  rejectionReasons: string[];
  activeMilestone: string;
  completedMilestonesCount: number;
  totalMilestonesCount: number;
  isGoalVerified: boolean;
}

/**
 * Extracts live candidate evaluation and workflow statistics from the working scratchpad
 */
let scratchpadStatsCache: { ref: unknown; stats: ScratchpadStats } | null = null;

export function extractScratchpadStats(scratchpad: Record<string, unknown> | null): ScratchpadStats {
  if (scratchpadStatsCache && scratchpadStatsCache.ref === scratchpad) {
    return scratchpadStatsCache.stats;
  }
  let evaluatedCount = 0;
  let rejectedCount = 0;
  let matchedCount = 0;
  const rejectionReasons: string[] = [];
  let activeMilestone = '';
  let completedMilestonesCount = 0;
  let totalMilestonesCount = 0;
  let isGoalVerified = false;

  if (scratchpad && typeof scratchpad === 'object') {
    const sp = scratchpad as Record<string, any>;
    if (Array.isArray(sp.evaluatedCandidates)) {
      evaluatedCount = sp.evaluatedCandidates.length;
      for (const cand of sp.evaluatedCandidates) {
        if (cand.verdict === 'rejected') {
          rejectedCount++;
          if (cand.rejectionReason) {
            rejectionReasons.push(cand.rejectionReason);
          }
        } else if (cand.verdict === 'candidate_matched') {
          matchedCount++;
        }
      }
    }
    if (Array.isArray(sp.extractedItems)) {
      evaluatedCount = Math.max(evaluatedCount, sp.extractedItems.length);
      matchedCount = Math.max(matchedCount, sp.extractedItems.length);
    }
    if (Array.isArray(sp.milestones)) {
      totalMilestonesCount = sp.milestones.length;
      completedMilestonesCount = sp.milestones.filter((m: any) => m.status === 'completed').length;
      const active = sp.milestones.find((m: any) => m.status === 'in_progress');
      if (active && active.name) {
        activeMilestone = active.name;
      }
    }
    if (sp.verificationGate?.satisfied || sp.workflowGate?.actionConfirmed) {
      isGoalVerified = true;
      matchedCount = Math.max(matchedCount, 1);
    }
  }

  const stats: ScratchpadStats = {
    evaluatedCount,
    rejectedCount,
    matchedCount,
    rejectionReasons,
    activeMilestone,
    completedMilestonesCount,
    totalMilestonesCount,
    isGoalVerified,
  };
  scratchpadStatsCache = { ref: scratchpad, stats };
  return stats;
}

export interface TaskCompletionVerification {
  isCompleted: boolean;
  completionPercentage: number;
  confidence: number;
  evidence: string;
  missingRequirements: string;
  canConclude: boolean;
  needsContinuation: boolean;
  suggestedNextAction?: string;
}

/**
 * Invokes the dedicated VLM task completion verification gate on the server.
 * Returns an evidence-backed completion report to decide whether the agent should terminate or continue.
 */
async function verifyTaskCompletionWithVlm(params: {
  task: string;
  taskMode: string;
  actionHistory: Array<{ action: string; target?: string; value?: string; thought?: string }>;
  maskedDom: string;
  screenshot?: string;
  scratchpad: Record<string, unknown> | null;
  step: number;
  maxSteps: number;
}): Promise<TaskCompletionVerification | null> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);
    const resp = await fetch(VERIFY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-secret-password': SECRET_PASSWORD,
      },
      body: JSON.stringify(params),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (!resp.ok) {
      console.warn(`[Verification Gate] HTTP error ${resp.status}`);
      return null;
    }
    const data = (await resp.json()) as { ok?: boolean; report?: TaskCompletionVerification };
    return data.report || null;
  } catch (err) {
    console.warn('[Verification Gate] Task completion verification check failed:', err);
    return null;
  }
}

/**
 * The central multimodal agentic loop.
 * Runs adaptively with dynamic VLM completion verification, scanning the DOM and screen,
 * querying the AI, executing actions, and verifying goals before termination.
 */
async function runAgentLoop(task: string, tabId: number): Promise<void> {
  console.log('🚀 runAgentLoop started');
  // --- Session logging (client-side, local only) ---
  const sessionId = generateSessionId();
  let timestamp = Date.now();
  const subTasks: string[] = [];
  let collectedActions: Array<{ type: string; selector?: string; id?: string; value?: string }> = [];

  // Log the session once the loop terminates (success, done, or abort).
  const finalizeSession = async (
    maskedDomText: string,
    maskedImageBase64: string
  ): Promise<void> => {
    const session: AgentSession = {
      sessionId,
      timestamp,
      userPrompt: task,
      subTasks,
      maskedDomText,
      maskedImageBase64,
      returnedActions: collectedActions,
    };
    await SessionLogger.logSession(session);
  };

  // Destination-First Tab Setup & Pre-Flight Navigation:
  // Check if the user's task specifies a target domain/URL (e.g. LinkedIn, Amazon, Twitter, etc.).
  let preResolvedDestinationUrl: string | null = null;
  if (typeof browser?.tabs?.get === 'function') {
    try {
      const tab = await browser.tabs.get(tabId);
      preResolvedDestinationUrl = resolveTargetUrlFromTask(task, tab?.url);
      const isRestricted = isRestrictedUrl(tab?.url);
      const isDashboardTab = tab?.url?.includes('dashboard.html');

      if (preResolvedDestinationUrl) {
        // Direct destination navigation: NEVER load or touch google.com!
        safeSendMessage({
          type: 'LOG_UPDATE',
          payload: `🌐 Destination detected: Navigating directly to ${preResolvedDestinationUrl}...`,
        });

        if (isDashboardTab && typeof browser?.tabs?.create === 'function') {
          const freshTab = await browser.tabs.create({ url: preResolvedDestinationUrl, active: true });
          if (freshTab && freshTab.id) {
            tabId = freshTab.id;
          }
        } else if (typeof browser?.tabs?.update === 'function') {
          await browser.tabs.update(tabId, { url: preResolvedDestinationUrl });
        }

        collectedActions.push({ type: 'navigate', value: preResolvedDestinationUrl });
        await waitForTabReady(tabId, 6000);
        await sleep(800);
      } else if (isRestricted) {
        // Only if starting on an unnavigable internal/new tab with NO explicit destination,
        // provide a standard search gateway.
        safeSendMessage({
          type: 'LOG_UPDATE',
          payload: '🚀 Homepage/New Tab detected. Auto-launching search gateway to start mission...',
        });

        if (isDashboardTab && typeof browser?.tabs?.create === 'function') {
          const freshTab = await browser.tabs.create({ url: 'https://www.google.com', active: true });
          if (freshTab && freshTab.id) {
            tabId = freshTab.id;
          }
        } else if (typeof browser?.tabs?.update === 'function') {
          await browser.tabs.update(tabId, { url: 'https://www.google.com' });
        }

        await waitForTabReady(tabId, 6000);
      }
    } catch (err) {
      console.warn('[background] Tab setup / destination check error:', err);
    }
  }

  // Ensure the content script is injected before starting the loop.
  safeSendMessage({ type: 'LOG_UPDATE', payload: 'Checking content script injection...' });
  const scriptReady = await ensureContentScriptInjected(tabId);
  if (!scriptReady) {
    safeSendMessage({ type: 'LOG_UPDATE', payload: 'Failed to inject content script. Make sure the tab is a normal web page (not chrome:// or a store page).' });
    setLoopStatus('Idle');
    return;
  }
  safeSendMessage({ type: 'LOG_UPDATE', payload: 'Content script ready.' });

  // Initialize SessionTabRegistry for multi-tab and popup coordination
  const tabRegistry = new SessionTabRegistry();
  try {
    const currentTab = await browser.tabs.get(tabId);
    tabRegistry.init(tabId, currentTab?.windowId || 0, currentTab?.url || '', currentTab?.title || '');
  } catch {
    tabRegistry.init(tabId);
  }
  tabRegistry.attachListeners(
    browser,
    async (childTabId) => {
      await ensureContentScriptInjected(childTabId).catch(() => {});
    },
    async (closedTabId, fallbackTabId) => {
      if (tabId === closedTabId && fallbackTabId > 0) {
        console.log(`[SessionTabRegistry] Active tab ${closedTabId} closed. Reconciling to tab ${fallbackTabId}`);
        tabId = fallbackTabId;
        tabRegistry.setActiveTab(tabId);
        await browser.tabs.update(tabId, { active: true }).catch(() => {});
        await waitForTabReady(tabId).catch(() => {});
        await ensureContentScriptInjected(tabId).catch(() => {});
        await browser.tabs.sendMessage(tabId, { type: 'SHOW_SHIELD', payload: { active: true } }).catch(() => {});
      }
    }
  );

  // Track failed selectors with retry counts (resets on DOM change)
  const initialTaskMode = detectTaskMode(task);
  let activeTaskMode: 'shopping' | 'workflow' | 'info' | 'coding' | 'formfill' = initialTaskMode;
  const failedSelectorCounts = new Map<string, number>();
  let consecutiveFailures = 0;
  const MAX_CONSECUTIVE_FAILURES = 3;
  let previousDomHash = '';
  let currentScratchpad: Record<string, unknown> | null = null;
  let lastMaskedText = '';
  let lastRedactedImage = '';
  let searchQueryCount = 0;
  let scrollCount = 0;
  let candidateInspectionCount = 0;
  let previousAction: { type: string; id?: string; selector?: string; value?: string } | null = null;
  // effect: did the page observably change after this action? ('changed' |
  // 'unchanged' | undefined). Reported to the server so the VLM stops picking
  // dead elements — the core of "verify the work was actually done".
  const actionHistory: Array<{ action: string; target?: string; value?: string; effect?: string }> = [];
  let lastTypedText = '';
  let lastTypedFieldKey: string | null = null;
  let lastSubmittedContent = '';
  let lastSubmittedStep = -1;
  const workflowState = {
    contentTyped: false,
    typedContentSnippet: '',
    submissionInitiated: false,
    submissionStep: -1,
    submissionButtonLabel: '',
    submittedFieldKey: null as string | null,
  };
  const singleSubmitRequested = isSingleSubmitRequested(task);
  const languageConstraint = detectLanguageConstraint(task);
  let totalSubmitClicks = 0;
  let lastThought = '';
  let completedSuccessfully = false;
  let isTaskFinished = false;
  let finalStep = 1;
  let currentMaxSteps = INITIAL_MAX_STEPS;
  stopRequested = false;

  safeSendMessage({ type: 'AGENT_STATUS', payload: { isRunning: true } });
  try {
    await browser.tabs.sendMessage(tabId, { type: 'SHOW_SHIELD', payload: { active: true } });
  } catch {
    // ignore
  }

  if (preResolvedDestinationUrl) {
    safeSendMessage({
      type: 'AGENT_ACTIVITY',
      payload: {
        step: 1,
        maxSteps: currentMaxSteps,
        phase: 'Executing',
        thought: `Navigated directly to destination from task: ${preResolvedDestinationUrl}`,
        action: 'navigate',
        targetLabel: preResolvedDestinationUrl,
        value: preResolvedDestinationUrl,
        statusText: `Navigated directly to ${preResolvedDestinationUrl}`,
        taskMode: activeTaskMode,
        actionCount: 1,
        ...extractScratchpadStats(currentScratchpad),
      },
    });
  }

  try {
    for (let step = 1; step <= currentMaxSteps; step++) {
      finalStep = step;
      if (stopRequested) {
        safeSendMessage({ type: 'LOG_UPDATE', payload: '🛑 Agent stopped by user.' });
        break;
      }

      // Check if target tab is still open; auto-reconcile to session fallback if child tab was closed
      try {
        const tabCheck = await browser.tabs.get(tabId);
        if (!tabCheck) {
          throw new Error('Tab not found');
        }
      } catch {
        const fallbackId = tabRegistry.unregisterTab(tabId);
        if (fallbackId > 0 && fallbackId !== tabId) {
          safeSendMessage({
            type: 'LOG_UPDATE',
            payload: `Tab ${tabId} was closed externally. Auto-reconciling to session tab ${fallbackId}...`,
          });
          tabId = fallbackId;
          tabRegistry.setActiveTab(tabId);
          await browser.tabs.update(tabId, { active: true }).catch(() => {});
          await waitForTabReady(tabId).catch(() => {});
          await ensureContentScriptInjected(tabId).catch(() => {});
          await browser.tabs.sendMessage(tabId, { type: 'SHOW_SHIELD', payload: { active: true } }).catch(() => {});
        } else {
          safeSendMessage({ type: 'LOG_UPDATE', payload: 'All session tabs were closed. Aborting agent loop.' });
          break;
        }
      }

      // Telemetry: mark loop as scanning at the top of every step.
      setLoopStatus('Scanning');
      const stepStartStats = extractScratchpadStats(currentScratchpad);
      safeSendMessage({
        type: 'AGENT_ACTIVITY',
        payload: {
          step,
          maxSteps: currentMaxSteps,
          phase: 'Scanning',
          thought: lastThought,
          statusText: `Step ${step}/${currentMaxSteps}: Scanning DOM structure & visual frame...`,
          taskMode: activeTaskMode,
          actionCount: collectedActions.length,
          ...stepStartStats,
        },
      });
      // Step A: Log scanning intent
      safeSendMessage({ type: 'LOG_UPDATE', payload: `Step ${step}: Scanning DOM & capturing screen...` });

      // Step B: GET_DOM — fetch masked DOM text (await maskedText)
      let maskedText = '';
      let domFetchSuccess = false;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const domResponse = await browser.tabs.sendMessage(tabId, {
            type: 'GET_DOM',
          });

          if (domResponse && domResponse.success && domResponse.data) {
            const domData = JSON.parse(domResponse.data);
            maskedText = domData.maskedText || '';
            lastMaskedText = maskedText;
            domFetchSuccess = true;
            break;
          }
        } catch {
          await ensureContentScriptInjected(tabId, 2);
          await sleep(500);
        }
      }

      if (!domFetchSuccess) {
        safeSendMessage({ type: 'LOG_UPDATE', payload: `Step ${step}: Reconnecting to page...` });
        await waitForTabReady(tabId);
        continue;
      }

      // Stuck detection via content fingerprint (FNV-1a over normalized DOM
      // text — immune to agent-id churn and timestamp noise, unlike the old
      // length+'_'+count hash which collided constantly).
      const currentDomHash = fingerprintDom(maskedText);
      if (currentDomHash === previousDomHash && currentDomHash !== '0_0') {
        consecutiveFailures++;
        if (consecutiveFailures >= 12) {
          safeSendMessage({ type: 'LOG_UPDATE', payload: `Agent paused: Page unchanged for 12 consecutive steps. Ending run.` });
          break;
        }
      } else {
        consecutiveFailures = 0;
        failedSelectorCounts.clear();
      }
      previousDomHash = currentDomHash;

      // -----------------------------------------------------------------------
      // PRE-FLIGHT UNIVERSAL WORKFLOW COMPLETION TERMINATOR
      // If content was already typed and submitted in a previous step, or if the page DOM
      // displays a platform submission confirmation toast (e.g. LinkedIn "Post successful" / "View post",
      // Twitter "Your post was sent", email "Message sent", or web form confirmation),
      // terminate IMMEDIATELY with action: 'done' WITHOUT capturing screenshots or querying the VLM!
      // -----------------------------------------------------------------------
      const maskedTextLower = maskedText.toLowerCase();
      const hasSubmissionConfirmationToast = [
        'post successful',
        'view post',
        'post published',
        'your post was shared',
        'your post was sent',
        'your tweet was sent',
        'message sent',
        'your message has been sent',
        'email sent successfully',
        'response has been recorded',
        'form submitted successfully',
        'thank you for your submission',
        'submission confirmed',
        'submission received',
      ].some((term) => maskedTextLower.includes(term));

      const hasClosedComposerOnFeed =
        (maskedTextLower.includes('start a post') || maskedTextLower.includes('compose') || maskedTextLower.includes('new tweet')) &&
        !maskedTextLower.includes('contenteditable="true"') &&
        !maskedTextLower.includes('share your thoughts');

      const hasSubstantialTypedContent = workflowState.contentTyped || lastTypedText.length > 15;
      const isPostSubmissionStep =
        hasSubstantialTypedContent &&
        (workflowState.submissionInitiated ||
          (lastSubmittedContent && lastSubmittedStep > 0) ||
          (step >= 4 && lastTypedText.length > 30));

      if (
        activeTaskMode === 'workflow' &&
        isPostSubmissionStep &&
        (hasSubmissionConfirmationToast || hasClosedComposerOnFeed || step > (workflowState.submissionStep > 0 ? workflowState.submissionStep : lastSubmittedStep))
      ) {
        const actionLabel = workflowState.submissionButtonLabel || 'Post';
        console.log(`✅ [Universal Workflow Pre-Flight Terminator] Submission confirmed on page (${actionLabel}). Concluding mission.`);
        safeSendMessage({
          type: 'LOG_UPDATE',
          payload: `✅ Universal Workflow Complete: ${actionLabel} submitted and confirmed on page. Mission accomplished!`,
        });

        const targetLabel = 'Workflow Executed & Verified';
        const statusText = 'Workflow action executed successfully!';
        const summaryText = `Workflow successfully executed: Content submitted via ${actionLabel} and confirmed on page.`;

        safeSendMessage({
          type: 'AGENT_ACTIVITY',
          payload: {
            step,
            maxSteps: currentMaxSteps,
            phase: 'Complete',
            thought: `Workflow submission verified on page (${actionLabel}). Concluding mission.`,
            action: 'done',
            targetLabel,
            statusText,
            summary: summaryText,
            taskMode: activeTaskMode,
            actionCount: collectedActions.length,
            ...extractScratchpadStats(currentScratchpad),
          },
        });
        completedSuccessfully = true;
        isTaskFinished = true;
        collectedActions.push({ type: 'done' });
        await finalizeSession(lastMaskedText, lastRedactedImage);
        setLoopStatus('Idle');
        safeSendMessage({ type: 'AGENT_STATUS', payload: { isRunning: false } });
        try {
          await browser.tabs.update(tabId, { active: true });
          await browser.tabs.sendMessage(tabId, { type: 'SHOW_SHIELD', payload: { active: false } });
        } catch {
          // ignore
        }
        break;
      }

      // -----------------------------------------------------------------------
      // PRE-FLIGHT CODING COMPLETION TERMINATOR
      // If the agent clicked Submit on a coding platform in a previous step and
      // the page now shows an acceptance verdict, conclude WITHOUT another VLM call.
      // -----------------------------------------------------------------------
      if (activeTaskMode === 'coding' || singleSubmitRequested) {
        const hasAcceptVerdict = [
          'accepted',
          'all test cases passed',
          'solution accepted',
          'submission accepted',
        ].some((term) => maskedTextLower.includes(term));
        const didSubmitCode =
          totalSubmitClicks >= 1 ||
          actionHistory.some((a) => {
            const act = String(a.action || '').toLowerCase();
            const tgt = String(a.target || '').toLowerCase();
            const val = String(a.value || '').toLowerCase();
            return act === 'click' && isSubmitButtonTarget(`${tgt} ${val}`);
          });
        if (didSubmitCode && hasAcceptVerdict) {
          console.log('✅ [Coding Pre-Flight Terminator] Submission accepted on page. Concluding mission.');
          safeSendMessage({
            type: 'LOG_UPDATE',
            payload: '✅ Coding Complete: solution submitted and accepted on page. Mission accomplished!',
          });
          safeSendMessage({
            type: 'AGENT_ACTIVITY',
            payload: {
              step,
              maxSteps: currentMaxSteps,
              phase: 'Complete',
              thought: 'Submission accepted on page. Concluding mission.',
              action: 'done',
              targetLabel: 'Solution Accepted',
              statusText: 'Coding task completed successfully!',
              summary: 'Solution submitted and accepted — all test cases passed.',
              taskMode: activeTaskMode,
              actionCount: collectedActions.length,
              ...extractScratchpadStats(currentScratchpad),
            },
          });
          completedSuccessfully = true;
          isTaskFinished = true;
          collectedActions.push({ type: 'done' });
          await finalizeSession(lastMaskedText, lastRedactedImage);
          setLoopStatus('Idle');
          safeSendMessage({ type: 'AGENT_STATUS', payload: { isRunning: false } });
          try {
            await browser.tabs.update(tabId, { active: true });
            await browser.tabs.sendMessage(tabId, { type: 'SHOW_SHIELD', payload: { active: false } });
          } catch {
            // ignore
          }
          break;
        }

        const hasFailVerdict = [
          'wrong answer',
          'runtime error',
          'compilation error',
          'time limit exceeded',
          'memory limit exceeded',
          'failed',
        ].some((term) => maskedTextLower.includes(term));

        if (didSubmitCode && hasFailVerdict) {
          console.warn('⚠ [Coding Pre-Flight Guard] Submission produced failing verdict or errors. Concluding with manual handoff.');
          safeSendMessage({
            type: 'LOG_UPDATE',
            payload: '⚠ Action Notice: Submission was executed once, but the platform reported errors or test failures. Please inspect and complete manually.',
          });
          safeSendMessage({
            type: 'AGENT_ACTIVITY',
            payload: {
              step,
              maxSteps: currentMaxSteps,
              phase: 'Complete',
              thought: 'Submission executed once. Platform reported test errors. Escalating to manual completion.',
              action: 'done',
              targetLabel: 'Manual Action Required',
              statusText: 'Manual Action Required: Test errors detected.',
              summary: 'Manual Action Required: Submission was performed once as instructed. Test failures or errors were detected on page. Please inspect and finish manually.',
              taskMode: activeTaskMode,
              actionCount: collectedActions.length,
              ...extractScratchpadStats(currentScratchpad),
            },
          });
          completedSuccessfully = true;
          isTaskFinished = true;
          collectedActions.push({ type: 'done' });
          await finalizeSession(lastMaskedText, lastRedactedImage);
          setLoopStatus('Idle');
          safeSendMessage({ type: 'AGENT_STATUS', payload: { isRunning: false } });
          try {
            await browser.tabs.update(tabId, { active: true });
            await browser.tabs.sendMessage(tabId, { type: 'SHOW_SHIELD', payload: { active: false } });
          } catch {
            // ignore
          }
          break;
        }

        const lastSubmitActionIndex = actionHistory.map((a) => a.action).lastIndexOf('click');
        const stepsSinceSubmit = actionHistory.length - 1 - lastSubmitActionIndex;
        if (didSubmitCode && stepsSinceSubmit >= 1 && !hasAcceptVerdict) {
          console.warn('⚠ [Coding Pre-Flight Guard] Submission executed once but acceptance not confirmed. Concluding with manual handoff.');
          safeSendMessage({
            type: 'LOG_UPDATE',
            payload: '⚠ Action Notice: Submission was executed once as instructed. Automatic verification is unconfirmed. Please verify and complete manually.',
          });
          safeSendMessage({
            type: 'AGENT_ACTIVITY',
            payload: {
              step,
              maxSteps: currentMaxSteps,
              phase: 'Complete',
              thought: 'Submission was executed once. Status is unverified on page. Handing off to user.',
              action: 'done',
              targetLabel: 'Manual Action Required',
              statusText: 'Manual Action Required: Page state unverified.',
              summary: 'Manual Action Required: Submission was triggered once as instructed. Page state is unconfirmed. Please check the page and finish manually.',
              taskMode: activeTaskMode,
              actionCount: collectedActions.length,
              ...extractScratchpadStats(currentScratchpad),
            },
          });
          completedSuccessfully = true;
          isTaskFinished = true;
          collectedActions.push({ type: 'done' });
          await finalizeSession(lastMaskedText, lastRedactedImage);
          setLoopStatus('Idle');
          safeSendMessage({ type: 'AGENT_STATUS', payload: { isRunning: false } });
          try {
            await browser.tabs.update(tabId, { active: true });
            await browser.tabs.sendMessage(tabId, { type: 'SHOW_SHIELD', payload: { active: false } });
          } catch {
            // ignore
          }
          break;
        }
      }

      // Step C: GET_SCREENSHOT — capture + locally redact (await { image, rawImage, legend })
      // Telemetry: redaction happens locally via Canvas + MediaPipe + Tesseract.
      setLoopStatus('Redacting');
      safeSendMessage({
        type: 'AGENT_ACTIVITY',
        payload: {
          step,
          maxSteps: currentMaxSteps,
          phase: 'Redacting',
          thought: lastThought,
          statusText: `Step ${step}/${currentMaxSteps}: Shielding sensitive data locally in enclave...`,
          ...extractScratchpadStats(currentScratchpad),
        },
      });

      let rawImage = '';
      let redactedImage = '';
      let redaction_legend: Array<{ id: string; type: string; bbox: number[] }> = [];
      try {
        const screenshotResponse = await Promise.race([
          browser.tabs.sendMessage(tabId, {
            type: 'GET_SCREENSHOT',
          }),
          new Promise<null>((res) => setTimeout(() => res(null), 8000)),
        ]);

        if (screenshotResponse && screenshotResponse.success && screenshotResponse.image) {
          // Strip the data-URL prefix — the server expects raw base64 and
          // re-attaches 'data:image/jpeg;base64,' itself before calling the VLM.
          redactedImage = screenshotResponse.image.replace(/^data:image\/\w+;base64,/, '');
          if (screenshotResponse.rawImage) {
            rawImage = screenshotResponse.rawImage.replace(/^data:image\/\w+;base64,/, '');
          }
          // Store the redaction legend returned with the screenshot.
          redaction_legend = screenshotResponse.legend || [];
          lastRedactedImage = redactedImage;
        }
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        console.warn('Content script GET_SCREENSHOT error:', reason);
        // Surface fail-closed aborts in the HUD instead of silently going
        // DOM-only — the operator must know the VLM is flying blind.
        safeSendMessage({
          type: 'LOG_UPDATE',
          payload: `⚠ Visual frame unavailable (${reason.slice(0, 120)}). Proceeding with DOM-first perception.`,
        });
      }

      // FAIL-SAFE BULLETPROOF RAW CAPTURE:
      // If content script timed out or failed to return rawImage, capture directly via service worker
      // so raw-images/ is NEVER missed under any circumstances!
      if (!rawImage && typeof browser?.tabs?.captureVisibleTab === 'function') {
        try {
          const directCapture = await browser.tabs.captureVisibleTab(null, {
            format: 'jpeg',
            quality: 70,
          });
          if (directCapture) {
            rawImage = directCapture.replace(/^data:image\/\w+;base64,/, '');
            console.log(`📸 [Bulletproof Capture] Fallback direct capture succeeded for Step ${step}`);
          }
        } catch (captureErr) {
          console.warn(`[Bulletproof Capture] Direct captureVisibleTab fallback failed:`, captureErr);
        }
      }

      // Zero-Trust Fallback: If content script redaction timed out or failed, NEVER send unredacted screen to the cloud.
      // Gracefully proceed with DOM-first perception where all PII is already masked on the client.
      if (!redactedImage) {
        safeSendMessage({
          type: 'LOG_UPDATE',
          payload: `Step ${step}: Visual frame unavailable or timed out. Proceeding with DOM-first perception.`,
        });
        redactedImage = '';
        lastRedactedImage = '';
      }

      // VLM Visual Frame: The exact image payload transmitted to the VLM (local or hosted)
      const vlmImage = redactedImage || '';


      // Step E: Log VLM query intent
      // Telemetry: cloud-reasoning phase.
      setLoopStatus('Thinking');
      safeSendMessage({
        type: 'AGENT_ACTIVITY',
        payload: {
          step,
          maxSteps: currentMaxSteps,
          phase: 'Thinking',
          thought: lastThought,
          statusText: `Step ${step}/${currentMaxSteps}: Zero-trust reasoning & decision in progress...`,
          ...extractScratchpadStats(currentScratchpad),
        },
      });
      safeSendMessage({ type: 'LOG_UPDATE', payload: `Step ${step}: PII redacted locally. Querying hybrid VLM...` });

      // Step F: Fetch the AI decision from the server (task, maskedDom, redactedImage, redaction_legend, scratchpad, sessionId, step, rawImage, subTasks, actionHistory, vlmImage, taskEnvelope)
      // The envelope upscales the plain-English task once per run; the server
      // expands it into a cached Enhanced Brief on step 1.
      const taskEnvelope = buildTaskEnvelope(task, preResolvedDestinationUrl);
      let aiDecision;
      try {
        const roundTripStart = Date.now();
        aiDecision = await callServer(
          task,
          maskedText,
          redactedImage,
          redaction_legend,
          currentScratchpad,
          sessionId,
          step,
          rawImage,
          subTasks,
          actionHistory.slice(-8),
          vlmImage,
          taskEnvelope,
          tabRegistry.getOpenTabsPayload()
        );
        // Telemetry: record latency, request count, and outbound payload size.
        telemetryData.lastLatency = Date.now() - roundTripStart;
        telemetryData.apiCalls += 1;
        trackPayloadSent(maskedText, redactedImage);

      } catch (error) {
        const errMsg = error instanceof Error ? error.message : 'Unknown error';
        safeSendMessage({ type: 'LOG_UPDATE', payload: `Step ${step}: Server connection failed (${errMsg}). Aborting loop.` });
        break;
      }

      // Update scratchpad & thought from AI decision
      if (aiDecision) {
        // Canonical normalization of AI decision fields
        if (!aiDecision.selector && (aiDecision as any).target) {
          aiDecision.selector = String((aiDecision as any).target);
        }
        if (!aiDecision.id && typeof aiDecision.selector === 'string') {
          const idMatch = aiDecision.selector.match(/data-agent-id=['"]([^'"]+)['"]/);
          if (idMatch) {
            aiDecision.id = idMatch[1];
          } else if (aiDecision.selector.startsWith('agent-') || aiDecision.selector.startsWith('R')) {
            aiDecision.id = aiDecision.selector;
          }
        }
        if (!aiDecision.value) {
          if (typeof (aiDecision as any).text === 'string') aiDecision.value = (aiDecision as any).text;
          else if (typeof (aiDecision as any).url === 'string') aiDecision.value = (aiDecision as any).url;
          else if (typeof (aiDecision as any).query === 'string') aiDecision.value = (aiDecision as any).query;
        }
        if (aiDecision.action === 'navigate' && !aiDecision.value && (aiDecision as any).url) {
          aiDecision.value = (aiDecision as any).url;
        }

        // Universal URL typing auto-converter:
        // If the model generates action: 'type' where the value is a full URL or domain URL,
        // it intended to navigate to that destination rather than type text into an input.
        if (aiDecision.action === 'type' && typeof aiDecision.value === 'string') {
          const trimmedVal = aiDecision.value.trim().replace(/[\r\n]+$/, '');
          const isUrlLike =
            /^https?:\/\/[^\s]+$/i.test(trimmedVal) ||
            /^(?:www\.)[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/[^\s]*)?$/i.test(trimmedVal);
          if (isUrlLike) {
            console.log(`🌐 [Auto-Navigate] Converting action: 'type' with URL "${trimmedVal}" into action: 'navigate'`);
            safeSendMessage({
              type: 'LOG_UPDATE',
              payload: `🌐 Auto-Navigating directly to ${trimmedVal} instead of typing URL into input.`,
            });
            aiDecision.action = 'navigate';
            aiDecision.value = trimmedVal.startsWith('http') ? trimmedVal : `https://${trimmedVal}`;
            delete aiDecision.id;
            delete aiDecision.selector;
          }
        }

        if (aiDecision.thought) {
          lastThought = aiDecision.thought;
        }
        if (aiDecision.taskMode && typeof aiDecision.taskMode === 'string') {
          activeTaskMode = aiDecision.taskMode as 'shopping' | 'workflow' | 'info' | 'coding' | 'formfill';
        }
        if (aiDecision.updatedScratchpad) {
          currentScratchpad = aiDecision.updatedScratchpad;
          safeSendMessage({ type: 'SCRATCHPAD_UPDATE', payload: currentScratchpad });
        }
      }

      const updatedStats = extractScratchpadStats(currentScratchpad);

      // -----------------------------------------------------------------------
      // UNIVERSAL WORKFLOW POST-SUBMISSION & COMPLETION GUARD (per-field)
      // If the agent previously submitted content (via clicking Post/Send/Submit or Enter),
      // block re-opening the composer, duplicate submits, and re-typing into the
      // SAME field — but ALLOW typing into a DIFFERENT field (multi-field exam /
      // form-fill flows) and any action covered by a pending milestone.
      // -----------------------------------------------------------------------
      if (activeTaskMode === 'workflow' && (workflowState.submissionInitiated || (lastSubmittedContent && lastSubmittedStep > 0))) {
        const subStep = workflowState.submissionStep > 0 ? workflowState.submissionStep : lastSubmittedStep;
        const resolvedTargetText = getHumanReadableTarget(aiDecision.id || aiDecision.selector, maskedText, aiDecision.action, aiDecision.value);
        const targetDesc = `${aiDecision.selector || ''} ${aiDecision.id || ''} ${resolvedTargetText} ${aiDecision.thought || ''} ${typeof aiDecision.value === 'string' ? aiDecision.value : ''}`.toLowerCase();

        const verdict = shouldBlockTypeAfterSubmission({
          mode: activeTaskMode,
          submittedFieldKey:
            workflowState.submittedFieldKey ?? submittedFieldKeyFromHistory(actionHistory),
          decision: {
            action: aiDecision.action,
            target: aiDecision.id || aiDecision.selector || '',
            value: typeof aiDecision.value === 'string' ? aiDecision.value : '',
          },
          step,
          subStep,
          stats: {
            totalMilestonesCount: updatedStats.totalMilestonesCount,
            completedMilestonesCount: updatedStats.completedMilestonesCount,
            activeMilestone: updatedStats.activeMilestone,
          },
          targetDesc,
        });

        if (verdict.block) {
          const actionLabel = workflowState.submissionButtonLabel || 'Post';
          console.log(`✅ [Universal Workflow Guard] (${verdict.reason}) Workflow submission verified (${actionLabel}). Overriding to action: "done".`);
          safeSendMessage({
            type: 'LOG_UPDATE',
            payload: `✅ Workflow Complete: ${actionLabel} submitted and verified successfully. Concluding mission.`,
          });
          aiDecision.action = 'done';
          aiDecision.summary = `Workflow successfully executed: Content submitted via ${actionLabel} and confirmed on page.`;
          delete aiDecision.id;
          delete aiDecision.selector;
          delete aiDecision.value;
        }
      }

      // -----------------------------------------------------------------------
      // STRICT SINGLE-ACTION / SUBMIT-ONLY-ONCE & RUN-ERROR GUARD (CROSS-MODE)
      // If user instructed "submit only once" OR if submit was already clicked,
      // never allow another submit click under ANY circumstances.
      // Also block submit if Run execution failed with errors.
      // -----------------------------------------------------------------------
      const candidateTarget = getHumanReadableTarget(aiDecision.id || aiDecision.selector, maskedText, aiDecision.action, aiDecision.value);
      const candidateDesc = `${aiDecision.selector || ''} ${aiDecision.id || ''} ${candidateTarget} ${aiDecision.thought || ''}`.toLowerCase();
      const isCandidateSubmit = aiDecision.action === 'click' && isSubmitButtonTarget(candidateDesc);

      if (isCandidateSubmit) {
        // Guard A: Never submit failing code or if test cases haven't passed
        const hasRunErrors = ['wrong answer', 'runtime error', 'compilation error', 'time limit exceeded', 'failed'].some(
          (term) => maskedTextLower.includes(term)
        );
        if (hasRunErrors && activeTaskMode === 'coding') {
          console.warn(`🛑 [Submit Guard] Blocked submit on failing code/errors: ${candidateDesc}`);
          safeSendMessage({
            type: 'LOG_UPDATE',
            payload: '⚠ Action Notice: Test run reported failures or errors. Halting without submitting. Please review and submit manually.',
          });
          aiDecision.action = 'done';
          aiDecision.summary = 'Manual Action Required: Test cases encountered errors or failures during run. Aborting automatic submission; please complete and submit manually.';
          delete aiDecision.id;
          delete aiDecision.selector;
          delete aiDecision.value;
        } else {
          // Guard B: Single submit enforcement
          const singleVerdict = shouldBlockSingleAction({
            action: aiDecision.action,
            targetDesc: candidateDesc,
            submitCount: totalSubmitClicks,
            forceSingleSubmit: singleSubmitRequested && totalSubmitClicks >= 1,
          });

          if (singleVerdict.block) {
            console.warn(`🛑 [Single-Action Guard] Blocked duplicate submit click: ${candidateDesc}`);
            const hasAcceptVerdict = [
              'accepted',
              'all test cases passed',
              'solution accepted',
              'submission accepted',
              'form submitted successfully',
            ].some((term) => maskedTextLower.includes(term));

            if (hasAcceptVerdict) {
              safeSendMessage({
                type: 'LOG_UPDATE',
                payload: '✅ Mission Complete: Submission already performed and confirmed on page.',
              });
              aiDecision.action = 'done';
              aiDecision.summary = 'Task completed: Solution submitted once and confirmed accepted.';
            } else {
              safeSendMessage({
                type: 'LOG_UPDATE',
                payload: '⚠ Notice: Submit action was already executed once as instructed. Halting to avoid duplicate submissions. Please verify or finish manually.',
              });
              aiDecision.action = 'done';
              aiDecision.summary = 'Manual Action Required: Submit was clicked exactly once. Remaining checks or actions must be completed manually.';
            }
            delete aiDecision.id;
            delete aiDecision.selector;
            delete aiDecision.value;
          }
        }
      }

      // Track search query occurrences (shopping catalog queries)
      const isTypingSearch =
        activeTaskMode === 'shopping' &&
        aiDecision.action === 'type' &&
        typeof aiDecision.value === 'string' &&
        (aiDecision.value.includes('\n') || searchQueryCount >= 1);
      if (isTypingSearch) {
        searchQueryCount++;
      }

      // -----------------------------------------------------------------------
      // ANTI-LOOP GUARD 1: Product Page Re-Search Trap Interceptor (SHOPPING ONLY)
      // If previous action was clicking a candidate product, and the candidate was
      // rejected in the scratchpad, intercept attempts to re-type search queries
      // into a header search bar and override to 'back' to return to catalog.
      // -----------------------------------------------------------------------
      const isCandidateInspectionPhase =
        activeTaskMode === 'shopping' &&
        updatedStats.rejectedCount > 0 &&
        (!updatedStats.activeMilestone ||
          (!updatedStats.activeMilestone.toLowerCase().includes('navigate') &&
           !updatedStats.activeMilestone.toLowerCase().includes('query') &&
           !updatedStats.activeMilestone.toLowerCase().includes('search/filter')));

      let isGlobalSearchInput = false;
      if (isCandidateInspectionPhase && aiDecision.action === 'type') {
        const targetId = aiDecision.id || (aiDecision.selector && aiDecision.selector.match(/data-agent-id=['"]([^'"]+)['"]/)?.[1]);
        if (targetId) {
          const escapedId = targetId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const elementMatch = maskedText.match(new RegExp(`\\[${escapedId}\\]([^\n\r]+)`, 'i'));
          if (elementMatch) {
            const line = elementMatch[1].toLowerCase();
            const isModalOrEditor =
              line.includes('role="dialog"') ||
              line.includes('role="textbox"') ||
              line.includes('contenteditable') ||
              line.includes('ql-editor') ||
              line.includes('prosemirror') ||
              line.includes('drafteditor');
            const isSearchField =
              line.includes('type="search"') ||
              line.includes('role="search"') ||
              line.includes('name="q"') ||
              line.includes('name="field-keywords"') ||
              line.includes('twotabsearchtextbox') ||
              line.includes('search-input') ||
              line.includes('placeholder="search');

            isGlobalSearchInput = isSearchField && !isModalOrEditor;
          }
        }
      }

      const isProductPageReSearchTrap =
        activeTaskMode === 'shopping' &&
        isCandidateInspectionPhase &&
        isGlobalSearchInput &&
        previousAction?.type === 'click' &&
        aiDecision.action === 'type' &&
        typeof aiDecision.value === 'string' &&
        aiDecision.value.length > 2;

      if (isProductPageReSearchTrap) {
        console.log('🔄 [LoopGuard] Intercepted redundant search on product page. Overriding to "back" action to return to search catalog.');
        safeSendMessage({
          type: 'LOG_UPDATE',
          payload: '🔄 Anti-Loop Guard: Product rejected — backtracking to search catalog instead of re-searching.',
        });
        aiDecision.action = 'back';
        delete aiDecision.id;
        delete aiDecision.selector;
        delete aiDecision.value;
      }

      // -----------------------------------------------------------------------
      // ANTI-LOOP GUARD: Stutter Breaker (Action Repetition Breaker)
      // Detects when the agent gets trapped repeating the exact same action 3 times.
      // (Oscillation cycle breaker removed per user request)
      // -----------------------------------------------------------------------
      const currentTargetKey = aiDecision.id || aiDecision.selector || '';
      const currentActionSig = {
        action: aiDecision.action,
        target: currentTargetKey,
        value: typeof aiDecision.value === 'string' ? aiDecision.value.slice(0, 30) : '',
      };

      if (actionHistory.length >= 2) {
        const last1 = actionHistory[actionHistory.length - 1];
        const last2 = actionHistory[actionHistory.length - 2];
        const isStutter =
          last1.action === currentActionSig.action &&
          last1.target === currentActionSig.target &&
          last1.value === currentActionSig.value &&
          last2.action === currentActionSig.action &&
          last2.target === currentActionSig.target &&
          last2.value === currentActionSig.value;

        if (isStutter) {
          // Post-submit repetition in a single-shot workflow still means the
          // job is done — conclude instead of looping on the composer.
          if (activeTaskMode === 'workflow' && workflowState.submissionInitiated) {
            safeSendMessage({
              type: 'LOG_UPDATE',
              payload: `✅ Workflow Stutter Breaker: Concluding repeated action on "${currentActionSig.action}". Mission complete.`,
            });
            aiDecision.action = 'done';
            aiDecision.summary = `Workflow action concluded after repeated execution on ${currentActionSig.target || 'target'}.`;
            delete aiDecision.id;
            delete aiDecision.selector;
            delete aiDecision.value;
          } else if (aiDecision.action === 'click' && activeTaskMode !== 'coding' && activeTaskMode !== 'formfill') {
            aiDecision.action = 'scroll';
            aiDecision.value = 'down';
            delete aiDecision.id;
            delete aiDecision.selector;
          } else {
            // Never paper over repetition with a blind scroll or an
            // auto-clicked Submit (that is how half-written exams got
            // submitted). Surface it as a replan signal so the VLM picks a
            // DIFFERENT element or strategy next step.
            const replanNote =
              `Stutter: "${currentActionSig.action}" on "${currentActionSig.target || currentActionSig.value || 'page'}" ` +
              'repeated 3x. Choose a different element, scroll the right panel into view first, or read the verdict panel before acting again.';
            if (currentScratchpad && typeof currentScratchpad === 'object') {
              (currentScratchpad as Record<string, unknown>).replanDirective = replanNote;
            } else {
              currentScratchpad = { replanDirective: replanNote } as Record<string, unknown>;
            }
            safeSendMessage({ type: 'LOG_UPDATE', payload: `🔁 Replan signal recorded — skipping repeated action.` });
            continue;
          }
        }
      }

      // -----------------------------------------------------------------------
      // ANTI-LOOP GUARD 2: Deep Exploration vs. Saturation Balance (SHOPPING ONLY)
      // Top search results on Amazon/Flipkart are almost always sponsored ads.
      // Under step 10, NEVER declare saturation or premature completion — force scrolling organic listings.
      // -----------------------------------------------------------------------
      if (activeTaskMode === 'shopping') {
        if (step < 10 && updatedStats.matchedCount === 0) {
          if (currentScratchpad && typeof currentScratchpad === 'object') {
            (currentScratchpad as Record<string, unknown>).explorationDirective =
              'CONTINUE EXPLORING: The top items on screen are sponsored ads or out of budget. Do NOT stop or declare saturation. Scroll down to inspect organic results or click sidebar filters (Price / Rating) to locate qualifying items.';
          }
          if (aiDecision.action === 'done') {
            safeSendMessage({
              type: 'LOG_UPDATE',
              payload: `🛍 Catalog Guard: Premature exit intercepted (step ${step}/10, 0 matches). Scrolling down to inspect organic listings...`,
            });
            aiDecision.action = 'scroll';
            aiDecision.value = 'down';
            (aiDecision as any).amount = 800;
            delete aiDecision.id;
            delete aiDecision.selector;
          }
        } else if (step >= 16 && (candidateInspectionCount >= 2 || scrollCount >= 4)) {
          if (currentScratchpad && typeof currentScratchpad === 'object') {
            (currentScratchpad as Record<string, unknown>).saturationDirective =
              `CANDIDATE SATURATION (${updatedStats.evaluatedCount} evaluated): After thorough exploration across multiple scrolls/inspections, conclude with action 'done' and present your comparative summary of best alternatives.`;
          }
        }
      }

      // -----------------------------------------------------------------------
      // ANTI-LOOP GUARD 3: Saturation Forced Completion (ONLY AFTER DEEP SEARCH)
      // Only force completes if the model has actually searched & scrolled past step 22 in shopping
      // -----------------------------------------------------------------------
      if (
        activeTaskMode === 'shopping' &&
        step >= 22 &&
        updatedStats.evaluatedCount >= 3 &&
        aiDecision.action !== 'done' &&
        (searchQueryCount >= 3 || scrollCount >= 5 || consecutiveFailures >= 2)
      ) {
        safeSendMessage({
          type: 'LOG_UPDATE',
          payload: '🎯 Exploration threshold reached. Synthesizing comparative summary of evaluated options...',
        });
        aiDecision.action = 'done';
        const cands = (currentScratchpad as any)?.evaluatedCandidates || [];
        aiDecision.summary =
          `Evaluated ${updatedStats.evaluatedCount} candidate options against constraints. Comparative Summary:\n` +
          cands
            .map(
              (c: any, i: number) =>
                `${i + 1}. ${c.title || 'Option'}: Price ${c.price || 'N/A'}, Rating ${c.rating || 'N/A'}${
                  c.rejectionReason ? ` (Note: ${c.rejectionReason})` : ' (Matched)'
                }`
            )
            .join('\n') +
          '\n\nRecommendation: Evaluated top alternatives within budget.';
      }

      // Step G: If action === 'done', verify completion before terminating
      if (aiDecision.action === 'done') {
        // Query extra VLM task completion verification gate
        const vlmCheck = await verifyTaskCompletionWithVlm({
          task,
          taskMode: activeTaskMode,
          actionHistory: collectedActions,
          maskedDom: lastMaskedText,
          screenshot: lastRedactedImage,
          scratchpad: currentScratchpad,
          step,
          maxSteps: currentMaxSteps,
        });

        // If VLM judge indicates the task is NOT completed and needs continuation, reject premature done
        if (vlmCheck && !vlmCheck.isCompleted && vlmCheck.needsContinuation && step < currentMaxSteps) {
          safeSendMessage({
            type: 'LOG_UPDATE',
            payload: `⚠ VLM Completion Gate: Action 'done' rejected (${vlmCheck.completionPercentage}% complete). Missing: ${vlmCheck.missingRequirements}. Continuing execution...`,
          });
          if (currentScratchpad && typeof currentScratchpad === 'object') {
            (currentScratchpad as any).verificationDirective = `Previous 'done' rejected: ${vlmCheck.missingRequirements}. Suggested next step: ${vlmCheck.suggestedNextAction || 'Execute required completion steps.'}`;
          }
          await sleep(STEP_DELAY_MS);
          continue;
        }

        completedSuccessfully = true;
        finalStep = step;
        let matchDetails = '';
        let hasRealMatch = false;

        if (activeTaskMode === 'shopping') {
          if (currentScratchpad && typeof currentScratchpad === 'object') {
            const sp = currentScratchpad as Record<string, any>;
            const vg = sp.verificationGate || sp.matchedProduct || sp.selectedItem || sp.finalChoice;
            if (vg && typeof vg === 'object') {
              const rawTitle = vg.matchedTitle || vg.title || vg.name || '';
              const price = vg.matchedPrice || vg.price || '';
              const rating = vg.matchedRating || vg.rating || '';
              const isInvalidTitle =
                !rawTitle ||
                rawTitle === 'None' ||
                rawTitle.toLowerCase().includes('none') ||
                rawTitle.toLowerCase().includes('n/a');
              if (!isInvalidTitle && vg.satisfied !== false) {
                hasRealMatch = true;
                const details = [rawTitle, price, rating].filter(Boolean);
                matchDetails = ` Matched: ${details.join(' | ')}`;
              } else if (!isInvalidTitle) {
                const details = [rawTitle, price, rating].filter(Boolean);
                matchDetails = ` Best Alternative: ${details.join(' | ')}`;
              }
            }
          }
        } else if (activeTaskMode === 'workflow') {
          const sp = currentScratchpad as Record<string, any> | null;
          hasRealMatch = Boolean(sp?.workflowGate?.actionConfirmed || updatedStats.isGoalVerified);
        } else if (activeTaskMode === 'coding') {
          const sp = currentScratchpad as Record<string, any> | null;
          hasRealMatch = Boolean(sp?.submitted === true);
          if (!matchDetails && typeof sp?.lastVerdict === 'string' && sp.lastVerdict) {
            matchDetails = ` Verdict: ${String(sp.lastVerdict).slice(0, 120)}`;
          }
        } else {
          // info
          const sp = currentScratchpad as Record<string, any> | null;
          hasRealMatch = Boolean(sp?.verificationGate?.satisfied || (sp?.extractedItems && sp.extractedItems.length > 0));
        }

        const summaryText =
          typeof aiDecision.summary === 'string' && aiDecision.summary.trim()
            ? aiDecision.summary.trim()
            : typeof aiDecision.value === 'string' && aiDecision.value.trim()
            ? aiDecision.value.trim()
            : matchDetails || (activeTaskMode === 'workflow' ? 'Workflow action completed successfully.' : 'Mission completed successfully.');

        if (activeTaskMode === 'workflow') {
          safeSendMessage({ type: 'LOG_UPDATE', payload: `✅ Workflow Complete! ${summaryText.slice(0, 140)}` });
        } else if (activeTaskMode === 'coding') {
          safeSendMessage({ type: 'LOG_UPDATE', payload: `💻 Coding Complete! ${summaryText.slice(0, 140)}` });
        } else if (activeTaskMode === 'info') {
          safeSendMessage({ type: 'LOG_UPDATE', payload: `📊 Research Complete! ${summaryText.slice(0, 140)}` });
        } else {
          if (hasRealMatch) {
            safeSendMessage({ type: 'LOG_UPDATE', payload: `✅ Task Complete!${matchDetails}` });
          } else if (matchDetails) {
            safeSendMessage({ type: 'LOG_UPDATE', payload: `🎯 Exploration Concluded:${matchDetails}` });
          } else {
            safeSendMessage({ type: 'LOG_UPDATE', payload: `🎯 Exploration Concluded: Evaluated available options.` });
          }
        }

        const targetLabel =
          activeTaskMode === 'workflow'
            ? 'Workflow Executed & Verified'
            : activeTaskMode === 'coding'
            ? 'Solution Submitted & Verified'
            : activeTaskMode === 'info'
            ? 'Information Synthesized'
            : hasRealMatch
            ? 'Mission Goal Certified'
            : 'Catalog Options Evaluated';

        const statusText =
          activeTaskMode === 'workflow'
            ? 'Workflow action executed successfully!'
            : activeTaskMode === 'coding'
            ? 'Coding task completed and verified!'
            : activeTaskMode === 'info'
            ? 'Research and extraction completed.'
            : hasRealMatch
            ? 'Task completed successfully!'
            : 'Exploration completed. See evaluated options.';

        safeSendMessage({
          type: 'AGENT_ACTIVITY',
          payload: {
            step,
            maxSteps: currentMaxSteps,
            phase: 'Complete',
            thought: aiDecision.thought || lastThought,
            action: 'done',
            targetLabel,
            statusText,
            summary: summaryText,
            taskMode: activeTaskMode,
            actionCount: collectedActions.length,
            ...updatedStats,
          },
        });
        completedSuccessfully = true;
        isTaskFinished = true;
        collectedActions.push({ type: 'done' });
        await finalizeSession(lastMaskedText, lastRedactedImage);
        setLoopStatus('Idle');
        safeSendMessage({ type: 'AGENT_STATUS', payload: { isRunning: false } });
        try {
          await browser.tabs.update(tabId, { active: true });
          await browser.tabs.sendMessage(tabId, { type: 'SHOW_SHIELD', payload: { active: false } });
        } catch {
          // ignore
        }
        break;
      }

      // Skip only if selector repeatedly failed without DOM changes
      const rawTarget = aiDecision.selector || aiDecision.id || (typeof aiDecision.value === 'string' ? aiDecision.value.slice(0, 30) : 'action');
      const selectorKey = `${aiDecision.action}:${rawTarget}`;
      const failCount = failedSelectorCounts.get(selectorKey) || 0;
      if (failCount >= 2) {
        safeSendMessage({ type: 'LOG_UPDATE', payload: `⚠ Target "${selectorKey}" failed ${failCount} times consecutively. Skipping to allow alternative strategy.` });
        continue;
      }

      // Step G.2: Direct Navigation Handler via Native WebExtensions API
      if (aiDecision.action === 'navigate') {
        if (isTaskFinished) {
          console.log('[background] Task already completed; rejecting post-completion navigation.');
          break;
        }
        let targetUrl = (typeof aiDecision.value === 'string' ? aiDecision.value.trim() : '') || (aiDecision as any).url || '';
        // Guard against navigating back to google.com if we are already in an active workflow or past submission
        if (targetUrl.includes('google.com') && (activeTaskMode === 'workflow' || lastSubmittedStep > 0 || workflowState.submissionInitiated)) {
          console.log('[background] Guard: Rejecting navigation to google.com during workflow execution/completion.');
          continue;
        }
        if (targetUrl) {
          if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
            targetUrl = 'https://' + targetUrl;
          }
          setLoopStatus('Executing');
          collectedActions.push({ type: 'navigate', value: targetUrl });
          subTasks.push(`navigate: ${targetUrl}`);
          safeSendMessage({ type: 'LOG_UPDATE', payload: `Step ${step}: Navigating to ${targetUrl}...` });
          safeSendMessage({
            type: 'AGENT_ACTIVITY',
            payload: {
              step,
              maxSteps: currentMaxSteps,
              phase: 'Executing',
              thought: aiDecision.thought || `Navigating to ${targetUrl}`,
              action: 'navigate',
              targetLabel: targetUrl,
              value: targetUrl,
              statusText: `Step ${step}: Navigating to ${targetUrl}...`,
              taskMode: activeTaskMode,
              actionCount: collectedActions.length,
              ...updatedStats,
            },
          });
          consecutiveFailures = 0;
          previousDomHash = '';
          try {
            await browser.tabs.update(tabId, { url: targetUrl });
            await waitForTabReady(tabId);
            await sleep(1000);
            await ensureContentScriptInjected(tabId);
          } catch (navErr) {
            console.warn('[background] Direct navigation error:', navErr);
          }
          continue;
        }
      }

      // Multi-Tab & Popup Coordination Handlers
      if (aiDecision.action === 'switch_tab') {
        const query = aiDecision.value || aiDecision.id || aiDecision.selector || '';
        const targetTabId = tabRegistry.resolveTab(query);
        if (targetTabId && targetTabId !== tabId) {
          safeSendMessage({
            type: 'LOG_UPDATE',
            payload: `Step ${step}: Switching active tab to ${targetTabId} ("${query}")...`,
          });
          safeSendMessage({
            type: 'AGENT_ACTIVITY',
            payload: {
              step,
              maxSteps: currentMaxSteps,
              phase: 'Executing',
              thought: aiDecision.thought || `Switching to tab ${targetTabId}`,
              action: 'switch_tab',
              targetLabel: `Tab ${targetTabId}`,
              value: String(query),
              statusText: `Step ${step}: Switching tab to ${targetTabId}...`,
              taskMode: activeTaskMode,
              actionCount: collectedActions.length + 1,
              ...updatedStats,
            },
          });

          try {
            await detachCdp(tabId);
            await browser.tabs.sendMessage(tabId, { type: 'SHOW_SHIELD', payload: { active: false } }).catch(() => {});
          } catch {
            // ignore
          }

          try {
            await browser.tabs.update(targetTabId, { active: true });
            const targetTab = await browser.tabs.get(targetTabId);
            if (targetTab?.windowId) {
              await browser.windows?.update?.(targetTab.windowId, { focused: true }).catch(() => {});
            }
            tabId = targetTabId;
            tabRegistry.setActiveTab(tabId);
            await waitForTabReady(tabId);
            await ensureContentScriptInjected(tabId);
            await browser.tabs.sendMessage(tabId, { type: 'SHOW_SHIELD', payload: { active: true } }).catch(() => {});
          } catch (switchErr) {
            console.warn('[background] switch_tab error:', switchErr);
          }
          collectedActions.push({ type: 'switch_tab', value: String(query) });
          actionHistory.push({ action: 'switch_tab', target: String(targetTabId), value: String(query) });
          continue;
        } else {
          safeSendMessage({
            type: 'LOG_UPDATE',
            payload: `Step ${step}: switch_tab target "${query}" not found or already active. Continuing.`,
          });
        }
      }

      if (aiDecision.action === 'new_tab') {
        let targetUrl = (typeof aiDecision.value === 'string' ? aiDecision.value.trim() : '') || 'about:blank';
        if (targetUrl && !targetUrl.startsWith('http://') && !targetUrl.startsWith('https://') && targetUrl !== 'about:blank') {
          targetUrl = 'https://' + targetUrl;
        }
        safeSendMessage({
          type: 'LOG_UPDATE',
          payload: `Step ${step}: Opening auxiliary tab for ${targetUrl}...`,
        });
        try {
          await detachCdp(tabId);
          await browser.tabs.sendMessage(tabId, { type: 'SHOW_SHIELD', payload: { active: false } }).catch(() => {});
          const newTab = await browser.tabs.create({ url: targetUrl, active: true });
          if (newTab?.id) {
            tabRegistry.registerTab(newTab.id, newTab.windowId || 0, targetUrl, '', tabId);
            tabId = newTab.id;
            tabRegistry.setActiveTab(tabId);
            await waitForTabReady(tabId);
            await ensureContentScriptInjected(tabId);
            await browser.tabs.sendMessage(tabId, { type: 'SHOW_SHIELD', payload: { active: true } }).catch(() => {});
          }
        } catch (newTabErr) {
          console.warn('[background] new_tab error:', newTabErr);
        }
        collectedActions.push({ type: 'new_tab', value: targetUrl });
        actionHistory.push({ action: 'new_tab', target: '', value: targetUrl });
        continue;
      }

      if (aiDecision.action === 'close_tab') {
        const query = aiDecision.value || '';
        const targetToClose = query ? (tabRegistry.resolveTab(query) || tabId) : tabId;
        safeSendMessage({
          type: 'LOG_UPDATE',
          payload: `Step ${step}: Closing tab ${targetToClose}...`,
        });
        try {
          await detachCdp(targetToClose);
          await browser.tabs.remove(targetToClose).catch(() => {});
          const fallbackTabId = tabRegistry.unregisterTab(targetToClose);
          if (fallbackTabId && fallbackTabId > 0) {
            tabId = fallbackTabId;
            await browser.tabs.update(tabId, { active: true });
            await waitForTabReady(tabId);
            await ensureContentScriptInjected(tabId);
            await browser.tabs.sendMessage(tabId, { type: 'SHOW_SHIELD', payload: { active: true } }).catch(() => {});
          }
        } catch (closeErr) {
          console.warn('[background] close_tab error:', closeErr);
        }
        collectedActions.push({ type: 'close_tab', value: String(targetToClose) });
        actionHistory.push({ action: 'close_tab', target: String(targetToClose), value: '' });
        continue;
      }

      // Step G.1: Explicit 'wait' (verification hold emitted by the server
      // evidence gate). Re-observe the page instead of idling blindly: record
      // the hold in history and fall through to the settle delay + sleep
      // below. No EXECUTE_ACTION is dispatched for a hold.
      if (aiDecision.action === 'wait') {
        safeSendMessage({
          type: 'LOG_UPDATE',
          payload: `Step ${step}: Verification hold — re-observing page before next decision...`,
        });
        actionHistory.push({ action: 'wait', target: '', value: '' });
        if (actionHistory.length > 20) actionHistory.shift();
      } else if (
        aiDecision.action === 'click' ||
        aiDecision.action === 'select' ||
        aiDecision.action === 'zoom' ||
        aiDecision.action === 'type' ||
        aiDecision.action === 'navigate' ||
        aiDecision.action === 'scroll' ||
        aiDecision.action === 'back'
      ) {
        // Telemetry: local execution phase.
        setLoopStatus('Executing');
        collectedActions.push({
          type: aiDecision.action,
          selector: aiDecision.selector,
          id: aiDecision.id,
          value: aiDecision.value,
        });
        subTasks.push(aiDecision.id ?? aiDecision.selector ?? (typeof aiDecision.value === 'string' ? aiDecision.value : 'action'));
        const humanTarget = getHumanReadableTarget(aiDecision.id || aiDecision.selector, maskedText, aiDecision.action, aiDecision.value);
        const isBack = aiDecision.action === 'back';
        safeSendMessage({
          type: 'AGENT_ACTIVITY',
          payload: {
            step,
            maxSteps: currentMaxSteps,
            phase: isBack ? 'Backtracking' : 'Executing',
            thought: aiDecision.thought || lastThought,
            action: aiDecision.action,
            targetLabel: humanTarget,
            value: aiDecision.value,
            statusText: isBack
              ? (activeTaskMode === 'shopping' ? `Step ${step}: Backtracking to search catalog...` : `Step ${step}: Navigating back...`)
              : `Step ${step}: Executing ${aiDecision.action} on ${humanTarget}`,
            taskMode: activeTaskMode,
            actionCount: collectedActions.length + 1,
            ...updatedStats,
          },
        });
        safeSendMessage({ type: 'LOG_UPDATE', payload: `Step ${step}: Executing ${aiDecision.action} on ${humanTarget}` });
        previousAction = {
          type: aiDecision.action,
          id: aiDecision.id,
          selector: aiDecision.selector,
          value: aiDecision.value,
        };
        actionHistory.push({
          action: aiDecision.action,
          target: aiDecision.id || aiDecision.selector || '',
          value: typeof aiDecision.value === 'string' ? aiDecision.value.slice(0, 30) : '',
        });
        if (actionHistory.length > 20) actionHistory.shift();

        // Universal Submission Tracking: record typed content and submission events
        if (aiDecision.action === 'type' && typeof aiDecision.value === 'string') {
          lastTypedText = aiDecision.value.trim().replace(/[\r\n]+$/, '');
          lastTypedFieldKey = aiDecision.id || aiDecision.selector || null;
          if (lastTypedText.length > 15) {
            workflowState.contentTyped = true;
            workflowState.typedContentSnippet = lastTypedText.slice(0, 50);
          }
          // Multiline post composers (contenteditable, textbox, compose modals) should not treat Enter as post submission!
          const isPostComposerTarget = ['post', 'compose', 'tweet', 'contenteditable', 'textbox', 'share-box', 'feed-shared'].some((t) =>
            `${aiDecision.selector || ''} ${aiDecision.id || ''}`.toLowerCase().includes(t)
          );
          if (!isPostComposerTarget && (aiDecision.value.endsWith('\n') || aiDecision.value.endsWith('\r')) && lastTypedText.length > 15) {
            lastSubmittedContent = lastTypedText;
            lastSubmittedStep = step;
            workflowState.submissionInitiated = true;
            workflowState.submissionStep = step;
            workflowState.submissionButtonLabel = 'Enter';
            workflowState.submittedFieldKey = lastTypedFieldKey;
          }
        } else if (aiDecision.action === 'click') {
          const clickTargetText = `${aiDecision.selector || ''} ${aiDecision.id || ''} ${aiDecision.thought || ''} ${humanTarget}`.toLowerCase();
          const isOpenerClick = [
            'start a post',
            'create a post',
            'write a post',
            'start writing',
            'new post',
            'compose',
            'new tweet',
            'new message',
            'start a discussion',
          ].some((phrase) => clickTargetText.includes(phrase));

          const isSubmitClick = !isOpenerClick && isSubmitButtonTarget(clickTargetText);
          if (isSubmitClick) {
            totalSubmitClicks++;
            console.log(`📌 [Submit Guard] Submit click registered (${totalSubmitClicks} total).`);
          }
          const hasTypedSubstantialContent = workflowState.contentTyped || lastTypedText.length > 15;
          if (isSubmitClick && hasTypedSubstantialContent) {
            lastSubmittedContent = lastTypedText || workflowState.typedContentSnippet;
            lastSubmittedStep = step;
            workflowState.submissionInitiated = true;
            workflowState.submissionStep = step;
            workflowState.submissionButtonLabel = humanTarget || 'Post';
            workflowState.submittedFieldKey = lastTypedFieldKey;
          }
        }

        if (aiDecision.action === 'scroll') {
          scrollCount++;
        } else if (aiDecision.action === 'click') {
          const isCandidateClick =
            Boolean(updatedStats.activeMilestone &&
              (updatedStats.activeMilestone.toLowerCase().includes('inspect') ||
               updatedStats.activeMilestone.toLowerCase().includes('candidate') ||
               updatedStats.activeMilestone.toLowerCase().includes('spec'))) ||
            Boolean(aiDecision.thought && aiDecision.thought.toLowerCase().includes('candidate'));
          if (isCandidateClick) {
            candidateInspectionCount++;
          }
        }
        try {
          let actionResult: any = await browser.tabs.sendMessage(tabId, {
            type: 'EXECUTE_ACTION',
            payload: aiDecision,
          });

          // Enterprise CDP Hardware Click Layer: Dispatches OS-level click with isTrusted: true
          if (
            isCdpSupported() &&
            aiDecision.action === 'click' &&
            actionResult &&
            typeof (actionResult as any).clientX === 'number' &&
            typeof (actionResult as any).clientY === 'number' &&
            (actionResult as any).clientX > 0 &&
            (actionResult as any).clientY > 0
          ) {
            void dispatchCdpClick(tabId, (actionResult as any).clientX, (actionResult as any).clientY).catch((e) => {
              console.warn('[CDP] Hardware click notice:', e);
            });
          }

          // Enterprise CDP Hardware Typing Layer: Fallback for Monaco/CodeMirror or protected inputs
          if (
            isCdpSupported() &&
            aiDecision.action === 'type' &&
            typeof aiDecision.value === 'string' &&
            aiDecision.value.length > 0 &&
            (actionResult?.success === false || (actionResult as any)?.requiresCdpType)
          ) {
            console.log(`[CDP] Executing native hardware typing fallback on tab ${tabId}...`);
            const isCodeTarget =
              Boolean((actionResult as any)?.requiresCdpType) ||
              Boolean(aiDecision.selector?.includes('editor')) ||
              Boolean(aiDecision.selector?.includes('code')) ||
              Boolean(aiDecision.thought?.toLowerCase().includes('editor')) ||
              Boolean(aiDecision.thought?.toLowerCase().includes('solution'));

            let cdpTypeSuccess = false;
            // 1. Try atomic direct Code Editor injection first (bypasses CSP on Gradstreet/LeetCode/HackerRank)
            if (isCodeTarget) {
              cdpTypeSuccess = await dispatchCdpCodeEditorSet(tabId, aiDecision.value).catch((e) => {
                console.warn('[CDP] Editor direct set notice:', e);
                return false;
              });
              if (cdpTypeSuccess) {
                safeSendMessage({ type: 'LOG_UPDATE', payload: '⌨ Code injected into editor cleanly via CDP.' });
              }
            }

            // 2. Hardware fallback: select-all + backspace + type to wipe old comments (# Write your code here)
            if (!cdpTypeSuccess) {
              cdpTypeSuccess = await dispatchCdpType(tabId, aiDecision.value, { replace: isCodeTarget }).catch((e) => {
                console.warn('[CDP] Hardware type notice:', e);
                return false;
              });
              if (cdpTypeSuccess) {
                safeSendMessage({ type: 'LOG_UPDATE', payload: '⌨ Native hardware keystrokes injected via CDP.' });
              }
            }

            // 3. Clear any lingering selection on page
            void dispatchCdpClearSelection(tabId);

            if (cdpTypeSuccess) {
              if (!actionResult) {
                actionResult = { success: true };
              } else {
                actionResult.success = true;
                delete (actionResult as any).error;
              }
            }
          }
          // Capture content-script confirmed submission telemetry (strictly requires substantial typed content)
          const hasTypedSubstantialContent = workflowState.contentTyped || lastTypedText.length > 15;
          if (actionResult && (actionResult as any).isSubmitAction) {
            totalSubmitClicks = Math.max(totalSubmitClicks, 1);
            if (hasTypedSubstantialContent) {
              workflowState.submissionInitiated = true;
              workflowState.submissionStep = step;
              workflowState.submissionButtonLabel = (actionResult as any).buttonLabel || workflowState.submissionButtonLabel || 'Post';
              if (!workflowState.submittedFieldKey) {
                workflowState.submittedFieldKey = lastTypedFieldKey;
              }
            }
          }
          // Check if action actually succeeded
          if (actionResult && actionResult.success === false) {
            failedSelectorCounts.set(selectorKey, failCount + 1);
            safeSendMessage({ type: 'LOG_UPDATE', payload: `⚠ Action notice: ${actionResult.error || 'Failed'}.` });
            // Feed failure context into scratchpad for the next AI reasoning step
            if (currentScratchpad && typeof currentScratchpad === 'object') {
              (currentScratchpad as Record<string, unknown>).lastExecutionFailure = `Action '${aiDecision.action}' on '${selectorKey}' failed: ${actionResult.error}. Choose alternative element.`;
            }
          } else if (actionResult && actionResult.success === true) {
            failedSelectorCounts.delete(selectorKey);
            if (currentScratchpad && typeof currentScratchpad === 'object') {
              delete (currentScratchpad as Record<string, unknown>).lastExecutionFailure;
            }
          }
        } catch (error) {
          // If action triggers navigation (e.g. form submit on Enter or link click),
          // content script unloads and sendMessage rejects. This is expected!
          console.log('Action triggered navigation / page transition:', error);
        }
      }

      // Bug 7: Post-action dispatch settling delay (augmented for cascading dropdown / AJAX updates)
      const actionSettlingDelay =
        aiDecision.action === 'select' ||
        (typeof aiDecision.selector === 'string' && (aiDecision.selector.includes('select') || aiDecision.selector.includes('theme') || aiDecision.selector.includes('state')))
          ? 400
          : 250;
      await sleep(actionSettlingDelay);

      // Step I: Send WAIT_FOR_STABLE or wait for page navigation to complete.
      // Only full-wait after actions that can trigger navigation/loads; scroll
      // and type settle via the short delay above.
      const mayNavigate =
        aiDecision.action === 'navigate' ||
        aiDecision.action === 'click' ||
        aiDecision.action === 'select' ||
        aiDecision.action === 'back';
      if (mayNavigate) {
        try {
          await Promise.race([
            Promise.all([
              browser.tabs.sendMessage(tabId, { type: 'WAIT_FOR_STABLE' }).catch(() => null),
              waitForCdpNetworkIdle(tabId, 200, 1500),
            ]),
            new Promise<null>((res) => setTimeout(() => res(null), 1800)),
          ]);
        } catch {
          // Expected if page navigated and old script unloaded
        }
      }

      // If an action opened a child tab, track and register the new active tab
      try {
        const activeTabs = await browser.tabs.query({ active: true, currentWindow: true });
        if (
          activeTabs &&
          activeTabs[0]?.id &&
          activeTabs[0].id !== tabId &&
          !isRestrictedUrl(activeTabs[0].url)
        ) {
          const newTabId = activeTabs[0].id;
          const opener = (activeTabs[0] as any).openerTabId;
          if (opener === tabId || tabRegistry.hasTab(opener) || tabRegistry.hasTab(newTabId)) {
            tabRegistry.registerTab(
              newTabId,
              activeTabs[0].windowId || 0,
              activeTabs[0].url || '',
              activeTabs[0].title || '',
              opener || tabId
            );
            tabRegistry.setActiveTab(newTabId);
            tabId = newTabId;
            safeSendMessage({ type: 'LOG_UPDATE', payload: `Following child tab navigation (${tabId}).` });
            await ensureContentScriptInjected(tabId);
          }
        }
      } catch {
        // ignore
      }

      // Only hard-wait for tab readiness after navigation-like actions.
      // Scroll/type/select-in-place do not unload the content script, so the
      // previous unconditional 4s poll + 2.5s sleep was pure idle per step.
      if (mayNavigate) {
        await waitForTabReady(tabId);
      }

      // WORK VERIFICATION: did the action observably change the page? Re-hash
      // the DOM after navigation-like actions AND after typing (a silent
      // failed type is the most common invisible failure in writing tasks)
      // and mark the history entry, so the server/VLM sees "[NO PAGE CHANGE]"
      // instead of blindly retrying. (currentDomHash holds this step's
      // pre-action fingerprint.)
      const needsVerify =
        mayNavigate || aiDecision.action === 'type' || aiDecision.action === 'select';
      if (needsVerify && actionHistory.length > 0) {
        try {
          const verifyResp = await Promise.race([
            browser.tabs.sendMessage(tabId, { type: 'GET_DOM' }),
            new Promise<null>((res) => setTimeout(() => res(null), 3000)),
          ]);
          if (verifyResp && (verifyResp as any).success && (verifyResp as any).data) {
            const vDom = JSON.parse((verifyResp as any).data);
            const vText: string = vDom.maskedText || '';
            const vHash = fingerprintDom(vText);
            const last = actionHistory[actionHistory.length - 1];
            if (last) {
              last.effect = vHash === currentDomHash ? 'unchanged' : 'changed';
              if (last.effect === 'unchanged') {
                safeSendMessage({
                  type: 'LOG_UPDATE',
                  payload: `⚠ Verification: last ${last.action} produced no page change — will replan.`,
                });
              }
            }
          }
        } catch {
          // Verification is best-effort; an unreadable page simply stays 'unknown'.
        }
      }
      await sleep(STEP_DELAY_MS);

      // Dynamic Step Horizon Gate: If reaching currentMaxSteps without explicit done, evaluate completion
      if (step === currentMaxSteps && !isTaskFinished && !stopRequested) {
        safeSendMessage({
          type: 'LOG_UPDATE',
          payload: `🔍 Step Horizon Gate (${step}/${currentMaxSteps}): Triggering VLM task completion evaluation...`,
        });

        const horizonCheck = await verifyTaskCompletionWithVlm({
          task,
          taskMode: activeTaskMode,
          actionHistory: collectedActions,
          maskedDom: lastMaskedText,
          screenshot: lastRedactedImage,
          scratchpad: currentScratchpad,
          step,
          maxSteps: currentMaxSteps,
        });

        if (horizonCheck?.isCompleted) {
          completedSuccessfully = true;
          isTaskFinished = true;
          safeSendMessage({
            type: 'LOG_UPDATE',
            payload: `✅ VLM Horizon Gate: Task is verified 100% complete! Evidence: ${horizonCheck.evidence}`,
          });
          safeSendMessage({
            type: 'AGENT_ACTIVITY',
            payload: {
              step,
              maxSteps: currentMaxSteps,
              phase: 'Complete',
              thought: lastThought,
              action: 'done',
              targetLabel: 'Task Verified Complete',
              statusText: 'Task completed and verified by VLM completion gate.',
              summary: horizonCheck.evidence,
              taskMode: activeTaskMode,
              actionCount: collectedActions.length,
              ...extractScratchpadStats(currentScratchpad),
            },
          });
          break;
        } else if (
          horizonCheck &&
          horizonCheck.needsContinuation &&
          currentMaxSteps + EXTENSION_STEP_INCREMENT <= MAX_CEILING_STEPS
        ) {
          const prevLimit = currentMaxSteps;
          currentMaxSteps = Math.min(currentMaxSteps + EXTENSION_STEP_INCREMENT, MAX_CEILING_STEPS);
          safeSendMessage({
            type: 'LOG_UPDATE',
            payload: `⚡ Dynamic Budget Extension: Task is ${horizonCheck.completionPercentage}% complete (${horizonCheck.missingRequirements}). Extended step budget from ${prevLimit} to ${currentMaxSteps}!`,
          });
          if (currentScratchpad && typeof currentScratchpad === 'object') {
            (currentScratchpad as any).verificationDirective = `Task incomplete (${horizonCheck.completionPercentage}%): ${horizonCheck.missingRequirements}. Suggestion: ${horizonCheck.suggestedNextAction || 'Execute next step.'}`;
          }
        } else {
          safeSendMessage({
            type: 'LOG_UPDATE',
            payload: `🛑 Step Limit Reached (${currentMaxSteps} steps): Task not fully completed (${horizonCheck?.missingRequirements || 'limit reached'}). Concluding session.`,
          });
        }
      }
    }
    // Natural loop completion — log the session.
    await finalizeSession(lastMaskedText, lastRedactedImage);
    // Telemetry: loop is idle again.
    setLoopStatus('Idle');
    safeSendMessage({
      type: 'AGENT_ACTIVITY',
      payload: {
        step: finalStep,
        maxSteps: currentMaxSteps,
        phase: completedSuccessfully ? 'Complete' : (stopRequested ? 'Aborted' : 'Incomplete'),
        thought: lastThought,
        statusText: completedSuccessfully
          ? 'Task completed successfully!'
          : stopRequested
          ? 'Agent stopped by user.'
          : 'Agent stopped: Task incomplete within step budget.',
        ...extractScratchpadStats(currentScratchpad),
      },
    });
  } catch (error) {
    // Any unexpected error: report and abort the loop
    safeSendMessage({ type: 'LOG_UPDATE', payload: `Agent loop error: ${error instanceof Error ? error.message : 'Unknown error'}` });
    await finalizeSession(lastMaskedText, lastRedactedImage);
    setLoopStatus('Idle');
  } finally {
    safeSendMessage({ type: 'AGENT_STATUS', payload: { isRunning: false } });
    if (!completedSuccessfully) {
      safeSendMessage({
        type: 'AGENT_ACTIVITY',
        payload: {
          step: finalStep,
          maxSteps: currentMaxSteps,
          phase: stopRequested ? 'Aborted' : 'Incomplete',
          thought: lastThought,
          statusText: stopRequested ? 'Agent stopped by user.' : 'Agent stopped: Task incomplete.',
          ...extractScratchpadStats(currentScratchpad),
        },
      });
    }
    try {
      await browser.tabs.update(tabId, { active: true });
      await browser.tabs.sendMessage(tabId, { type: 'SHOW_SHIELD', payload: { active: false } });
    } catch {
      // ignore
    }
    void detachCdp(tabId).catch(() => {});
    tabRegistry.detachListeners(browser);
  }
}
export default defineBackground(() => {
  // Run model availability check on startup so dashboard shows LIVE immediately
  void runModelAvailabilityCheck();

  // Configure Chrome side panel to open on toolbar icon click
  try {
    if ((chrome as any)?.sidePanel?.setPanelBehavior) {
      (chrome as any).sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch((e: unknown) => {
        console.warn('[background] sidePanel.setPanelBehavior error:', e);
      });
    }
  } catch (e) {
    console.warn('[background] sidePanel not available:', e);
  }

  // Enterprise Multi-Tab & Popup Navigation Router
  try {
    if (typeof chrome !== 'undefined' && chrome.webNavigation?.onCreatedNavigationTarget) {
      chrome.webNavigation.onCreatedNavigationTarget.addListener((details: any) => {
        if (details && details.tabId) {
          console.log(`[TabRouter] Detected popup or child navigation target: tab ${details.tabId} (parent ${details.sourceTabId})`);
        }
      });
    }
  } catch {
    // ignore
  }

  let lastTabCaptureTimestamp = 0;

  browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    console.log('📡 Received runtime message:', message);
    // PHASE 1 — Dashboard telemetry poll. Must stay synchronous (no async work)
    // so the dashboard's 1s setInterval never hangs.
    if (message?.type === 'GET_TELEMETRY') {
      if (!modelAvailabilityChecked) runModelAvailabilityCheck();
      sendResponse(telemetryData);
      return false;
    }

    // PHASE 5 — Local model runtime status poll.
    // Await the availability check BEFORE sending response so the dashboard
    // sees the correct 'live' status on first load.
    if (message?.type === 'GET_MODEL_STATUS') {
      void (async () => {
        if (!modelAvailabilityChecked) await runModelAvailabilityCheck();
        sendResponse(refreshModelStatus());
      })();
      return true; // async response
    }

    // Handle CAPTURE_TAB (screenshot request from content script) with rate-limiting & retry resilience
    if (message.type === 'CAPTURE_TAB') {
      const now = Date.now();
      const elapsed = now - lastTabCaptureTimestamp;
      const delay = elapsed < 500 ? 500 - elapsed : 0;

      setTimeout(async () => {
        try {
          lastTabCaptureTimestamp = Date.now();
          const dataUrl = await browser.tabs.captureVisibleTab(null, {
            format: 'jpeg',
            quality: 70,
          });
          sendResponse(dataUrl);
        } catch (_firstErr) {
          // Retry once after 600ms on rate-limit or transient window error
          setTimeout(async () => {
            try {
              lastTabCaptureTimestamp = Date.now();
              const retryUrl = await browser.tabs.captureVisibleTab(null, {
                format: 'jpeg',
                quality: 70,
              });
              sendResponse(retryUrl);
            } catch {
              sendResponse(null);
            }
          }, 600);
        }
      }, delay);

      // Return true to indicate async response
      return true;
    }

    // Handle STOP_AGENT
    if (message.type === 'STOP_AGENT') {
      stopRequested = true;
      setLoopStatus('Idle');
      browser.tabs.query({ active: true, currentWindow: true }).then((tabs) => {
        if (tabs[0]?.id) {
          browser.tabs.sendMessage(tabs[0].id, { type: 'SHOW_SHIELD', payload: { active: false } }).catch(() => {});
        }
      }).catch(() => {});
      sendResponse({ success: true });
      return false;
    }

    // Handle START_AGENT messages
    if (message.type === 'START_AGENT') {
      const task = message.payload;
      const specifiedTabId = message.targetTabId;

      // Telemetry: agent is leaving Idle as soon as a task is accepted.
      setLoopStatus('Scanning');

      // Send message to popup/sidepanel that the agent has started
      safeSendMessage({ type: 'LOG_UPDATE', payload: 'Agent started...' });

      // Immediately acknowledge message so the sender channel closes cleanly
      sendResponse({ success: true });

      // Run the continuous multimodal agentic loop in the background
      (async () => {
        try {
          let tabId = specifiedTabId;
          if (!tabId) {
            const tabs = await browser.tabs.query({ active: true, currentWindow: true });
            if (tabs && tabs[0]?.id) {
              tabId = tabs[0].id;
            }
          }

          if (!tabId) {
            safeSendMessage({ type: 'LOG_UPDATE', payload: 'No target tab found' });
            setLoopStatus('Idle');
            safeSendMessage({ type: 'AGENT_STATUS', payload: { isRunning: false } });
            return;
          }

          // Mitigate MV3 background timer throttling by ensuring target tab is active
          try {
            await browser.tabs.update(tabId, { active: true });
          } catch {
            // ignore
          }

          await runAgentLoop(task, tabId);
        } catch (error) {
          safeSendMessage({ type: 'LOG_UPDATE', payload: 'Agent loop failed to start' });
          setLoopStatus('Idle');
          safeSendMessage({ type: 'AGENT_STATUS', payload: { isRunning: false } });
        }
      })();

      return false;
    }

    return false;
  });

  // Ensure side panel opens when clicking extension action icon
  try {
    if ((chrome as any)?.sidePanel?.setPanelBehavior) {
      (chrome as any).sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
    }
  } catch {
    // ignore
  }
});

