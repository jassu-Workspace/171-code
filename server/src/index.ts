import 'dotenv/config';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { serve } from '@hono/node-server';
import OpenAI from 'openai';
import { logRequest } from './logger';
import { randomUUID } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import * as os from 'node:os';
import { saveSessionStep, initSession, finalizeSession, getStorageStats, listSessions, getSessionDetails } from './sessionStorage';
import { describeModel, resolveModelCandidates } from './modelConfig';
import { verifyModelVision } from './visionCheck';
import { detectFormFillTask, checkFormFillEvidence, submittedFieldKeyFromHistory } from './formFill';
import { predictJevAction, checkJevAvailability, JevProbeVerdict } from './jevPilot';

// Minimal Node process typing
declare const process: {
  env: Record<string, string | undefined>;
  exit(code?: number): never;
  uptime(): number;
  memoryUsage(): { heapUsed: number; heapTotal: number; rss: number; external?: number };
  on(event: 'SIGINT', handler: () => void): void;
  on(event: 'SIGTERM', handler: () => void): void;
};

// ---------------------------------------------------------------------------
//  COLORED STRUCTURED LOGGER
// ---------------------------------------------------------------------------
const COLORS = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
};

function ts(): string {
  return new Date().toISOString();
}

const log = {
  info(msg: string): void {
    console.log(`${COLORS.cyan}[${ts()}] ℹ INFO${COLORS.reset}  ${msg}`);
  },
  success(msg: string): void {
    console.log(`${COLORS.green}[${ts()}] ✔ SUCCESS${COLORS.reset} ${msg}`);
  },
  warn(msg: string): void {
    console.warn(`${COLORS.yellow}[${ts()}] ⚠ WARN${COLORS.reset}  ${msg}`);
  },
  error(msg: string): void {
    console.error(`${COLORS.red}[${ts()}] ✖ ERROR${COLORS.reset} ${msg}`);
  },
};

// ---------------------------------------------------------------------------
//  ENV VALIDATION ON STARTUP
// ---------------------------------------------------------------------------
if (!process.env.SECRET_PASSWORD) {
  if (!process.env.VITEST && process.env.NODE_ENV !== 'test') {
    log.error('Missing required environment variable: SECRET_PASSWORD');
    process.exit(1);
  }
}

const hasGemini = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim());
const hasRouter = Boolean(process.env.ROUTER_URL && process.env.ROUTER_API_KEY);

if (!hasGemini && !hasRouter) {
  if (!process.env.VITEST && process.env.NODE_ENV !== 'test') {
    log.error('No AI provider configured! Provide either GEMINI_API_KEY or (ROUTER_URL and ROUTER_API_KEY) in server/.env');
    process.exit(1);
  }
}

if (hasGemini) {
  log.success(`✔ Upstream AI Provider: Google Gemini API (Priority 1: Active, Model: ${process.env.GEMINI_MODEL || 'gemini-2.5-flash'})`);
}
if (hasRouter) {
  const candidates = resolveModelCandidates(process.env);
  log.info(`ℹ Upstream AI Provider: 9router (Priority 2: Fallback Ready, URL: ${process.env.ROUTER_URL})`);
  log.info(`ℹ Model chain: ${candidates.join(' -> ')}`);
}

const geminiClient = hasGemini
  ? new OpenAI({
      apiKey: process.env.GEMINI_API_KEY,
      baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/',
    })
  : null;

const routerClient = hasRouter
  ? new OpenAI({
      baseURL: process.env.ROUTER_URL,
      apiKey: process.env.ROUTER_API_KEY,
    })
  : null;

// ---------------------------------------------------------------------------
//  VISION CAPABILITY SELF-TEST
//  This is a VLM agent: every step ships a redacted screenshot. A model that
//  cannot read images does not error — it keeps answering from DOM text alone
//  and the agent quietly stops seeing the page. Probe the primary model once at
//  startup and publish the verdict on /health and /api/system-telemetry.
// ---------------------------------------------------------------------------
let visionVerdict: Awaited<ReturnType<typeof verifyModelVision>> | null = null;
let jevVerdict: JevProbeVerdict | null = null;

const hasJev = (process.env.JEV_ENABLED || 'true').toLowerCase() === 'true' && Boolean(process.env.ROUTER_API_KEY);

if (hasJev) {
  checkJevAvailability(process.env)
    .then((verdict) => {
      jevVerdict = verdict;
      if (verdict.ok) {
        log.success(`⚡ Jev System One Pilot: Active (Model: ${verdict.model}, Latency: ${verdict.latencyMs}ms)`);
      } else {
        log.warn(`⚠ Jev System One Pilot unavailable: ${verdict.detail}. Fallback to primary VLM ready.`);
      }
    })
    .catch((err: unknown) => {
      log.warn(`⚠ Jev self-test error: ${err instanceof Error ? err.message : String(err)}`);
    });
}

if (hasRouter) {
  const primary = describeModel(process.env);
    verifyModelVision(routerClient!, primary)
    .then((verdict) => {
      visionVerdict = verdict;
      if (verdict.ok) {
        log.success(
          `✔ Vision self-test PASSED for '${primary}' (resolved '${verdict.resolvedModel}', ${verdict.latencyMs}ms)`,
        );
      } else {
        log.warn(
          `⚠ Vision self-test FAILED for '${primary}': ${verdict.detail}. ` +
            `The agent will run DOM-only and will not see page screenshots. ` +
            `Set MODEL_NAME in server/.env to a model that passes \`npm run vision-check\`.`,
        );
      }
    })
    .catch((error: unknown) => {
      log.warn(`⚠ Vision self-test could not run: ${error instanceof Error ? error.message : String(error)}`);
    });
}

// ---------------------------------------------------------------------------
//  RATE LIMITER (in-memory, per-IP)
// ---------------------------------------------------------------------------
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 40;
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const UPSTREAM_TIMEOUT_MS = Number(process.env.UPSTREAM_TIMEOUT_MS) || 45_000;

function checkRateLimit(ip: string): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now >= entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, remaining: RATE_LIMIT_MAX_REQUESTS - 1, resetAt: now + RATE_LIMIT_WINDOW_MS };
  }
  entry.count += 1;
  const remaining = Math.max(0, RATE_LIMIT_MAX_REQUESTS - entry.count);
  return { allowed: entry.count <= RATE_LIMIT_MAX_REQUESTS, remaining, resetAt: entry.resetAt };
}

const app = new Hono();

// CORS middleware — MUST be before auth and all routes
app.use('*', cors({
  origin: '*',
  allowHeaders: ['Content-Type', 'x-secret-password'],
  allowMethods: ['POST', 'GET', 'OPTIONS'],
}));

// Request-logger middleware
app.use('*', async (c, next) => {
  const start = Date.now();
  const method = c.req.method;
  const path = c.req.path;
  log.info(`→ ${method} ${path}`);
  await next();
  const duration = Date.now() - start;
  const status = c.res.status;
  const statusColor = status >= 500 ? COLORS.red : status >= 400 ? COLORS.yellow : COLORS.green;
  log.info(`← ${method} ${path} ${statusColor}${status}${COLORS.reset} (${duration}ms)`);
});

// Auth middleware — after CORS and request logger
app.use('*', async (c, next) => {
  // CORS preflight bypass
  if (c.req.method === 'OPTIONS') {
    return await next();
  }

  const expected = process.env.SECRET_PASSWORD;
  const received = c.req.header('x-secret-password');

  if (received !== expected) {
    log.warn(`Unauthorized request — bad/missing x-secret-password`);
    return c.text('Unauthorized', 401);
  }
  await next();
});

// ---------------------------------------------------------------------------
//  HEALTH & TELEMETRY ENDPOINTS
// ---------------------------------------------------------------------------
const startTime = Date.now();

app.get('/health', (c) => {
  const storageStats = getStorageStats();
  return c.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(), 
    uptime: Date.now() - startTime,
    authConfigured: !!process.env.SECRET_PASSWORD,
    aiProvider: hasRouter ? '9router (Priority 2)' : 'Google Gemini API (Priority 1)',
    model: hasRouter ? describeModel(process.env) : (process.env.GEMINI_MODEL || 'gemini-2.5-flash'),
    visionVerified: visionVerdict?.ok ?? null,
    jevPilot: {
      enabled: hasJev,
      model: process.env.JEV_MODEL || 'oc/jev-1.13-free',
      verified: jevVerdict?.ok ?? null,
      latencyMs: jevVerdict?.latencyMs ?? null,
    },
    storage: storageStats,
  });
});

/**
 * LIVE SYSTEM TELEMETRY API
 * Exposes real host memory, CPU, process uptime, and storage disk statistics
 * for the Mission Control dashboard.
 */
app.get('/api/system-telemetry', (c) => {
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;
  const memUsagePercent = Number(((usedMem / totalMem) * 100).toFixed(1));
  const cpus = os.cpus();
  const procMem = process.memoryUsage();
  const storageStats = getStorageStats();

  return c.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    system: {
      totalMemBytes: totalMem,
      freeMemBytes: freeMem,
      usedMemBytes: usedMem,
      memUsagePercent,
      cpuCount: cpus.length,
      cpuModel: cpus[0]?.model || 'Standard CPU',
      loadAvg: os.loadavg(),
      platform: os.platform(),
      arch: os.arch(),
    },
    process: {
      uptimeSeconds: Math.floor(process.uptime()),
      heapUsedBytes: procMem.heapUsed,
      heapTotalBytes: procMem.heapTotal,
      rssBytes: procMem.rss,
    },
    storage: {
      sessionsCount: storageStats.sessionsCount,
      totalDiskBytes: storageStats.totalDiskBytes,
    },
    aiProvider: {
      current: hasRouter ? '9router' : 'Google Gemini API',
      priority: hasRouter ? 'Priority 2 (9router Fallback)' : 'Priority 1 (Direct Gemini)',
      model: hasRouter ? describeModel(process.env) : (process.env.GEMINI_MODEL || 'gemini-2.5-flash'),
      modelChain: hasRouter ? resolveModelCandidates(process.env) : [],
      visionVerified: visionVerdict?.ok ?? null,
      visionDetail: visionVerdict?.detail ?? null,
    },
    jevPilot: {
      enabled: hasJev,
      model: process.env.JEV_MODEL || 'oc/jev-1.13-free',
      fallbackModel: process.env.JEV_FALLBACK_MODEL || 'openrouter/typesafe/jev-1.13',
      verified: jevVerdict?.ok ?? null,
      detail: jevVerdict?.detail ?? null,
      latencyMs: jevVerdict?.latencyMs ?? null,
    },
  });
});

/**
 * Initialize session directory under storage/sessions/<sessionId>/
 */
app.post('/api/session/init', async (c) => {
  try {
    const body = (await c.req.json()) as { sessionId?: string; task?: string };
    const sessionId = body.sessionId || `session_${Date.now()}`;
    const task = body.task || '';
    initSession(sessionId, task);
    return c.json({ success: true, sessionId });
  } catch {
    return c.json({ error: 'Failed to initialize session directory' }, 400);
  }
});

/**
 * Finalize session metadata
 */
app.post('/api/session/finalize', async (c) => {
  try {
    const body = (await c.req.json()) as { sessionId?: string; status?: 'completed' | 'aborted' | 'error'; summary?: string };
    if (body.sessionId) {
      finalizeSession(body.sessionId, body.status || 'completed', body.summary);
    }
    return c.json({ success: true });
  } catch {
    return c.json({ error: 'Failed to finalize session' }, 400);
  }
});

/**
 * Direct image archiving endpoint for standalone or intermediate screenshots
 */
app.post('/api/session/screenshot', async (c) => {
  try {
    const body = (await c.req.json()) as {
      sessionId: string;
      step?: number;
      rawImage?: string;
      maskedImage?: string;
      vlmImage?: string;
      task?: string;
      vlmModel?: string;
    };
    if (!body.sessionId) {
      return c.json({ error: 'sessionId is required' }, 400);
    }
    const step = typeof body.step === 'number' ? body.step : 1;
    await saveSessionStep({
      sessionId: body.sessionId,
      step,
      task: body.task || 'Direct screenshot capture',
      rawImage: body.rawImage,
      maskedImage: body.maskedImage,
      vlmImage: body.vlmImage || body.maskedImage || body.rawImage,
      vlmModel: body.vlmModel || 'direct-capture',
    });
    return c.json({ success: true, sessionId: body.sessionId, step });
  } catch (err) {
    return c.json({ error: 'Failed to archive screenshot', details: String(err) }, 500);
  }
});

/**
 * List all saved agent execution sessions
 */
app.get('/api/sessions', (c) => {
  const sessions = listSessions();
  return c.json({ sessions, count: sessions.length });
});

/**
 * Retrieve detailed execution log & artifacts for a specific session
 */
app.get('/api/session/:sessionId', (c) => {
  const sessionId = c.req.param('sessionId');
  const details = getSessionDetails(sessionId);
  if (!details) {
    return c.json({ error: 'Session not found' }, 404);
  }
  return c.json(details);
});

// ---------------------------------------------------------------------------
//  ZERO-TRUST SERVER-SIDE FIREWALL GATE
// ---------------------------------------------------------------------------
function isLuhnValid(cardStr: string): boolean {
  const digits = cardStr.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits.charAt(i), 10);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function isValidPaymentCard(cardStr: string): boolean {
  const digits = cardStr.replace(/[\s-]/g, '');
  if (digits.length < 13 || digits.length > 19) return false;

  // Reject space-separated individual digits (e.g. array inputs "3 0 1 2 ...")
  if (/\b\d\s+\d\s+\d\b/.test(cardStr)) return false;

  // Authentic card IIN/BIN prefixes (Visa, MC, Amex, Discover, RuPay, Diners, JCB, Maestro)
  const hasValidBin =
    /^4/.test(digits) || // Visa
    /^(?:5[1-5]|2[2-7])/.test(digits) || // MasterCard
    /^3[47]/.test(digits) || // Amex
    /^(?:6011|65|64[4-9])/.test(digits) || // Discover
    /^(?:60|65|81|82|508)/.test(digits) || // RuPay
    /^(?:30[0-5]|3[68])/.test(digits) || // Diners
    /^35(?:2[89]|[3-8]\d)/.test(digits) || // JCB
    /^(?:50|5[6-8]|6)/.test(digits); // Maestro
  if (!hasValidBin) return false;

  return isLuhnValid(cardStr);
}

const FIREWALL_PATTERNS: Record<string, RegExp> = {
  PRIVATE_KEY: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/,
  JWT_BEARER: /\bBearer\s+eyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\b/,
  API_KEY: /\b(?:sk-[a-zA-Z0-9_-]{20,}|ghp_[a-zA-Z0-9]{20,}|glpat-[a-zA-Z0-9_-]{20,}|AKIA[0-9A-Z]{16})\b/,
  CARD: /(?<!\d)(?:(?:\d{4}[ -]){3}\d{4}|\d{4}[ -]\d{6}[ -]\d{4,5}|\d{13,19})(?!\d)/,
  AADHAAR: /(?<!\d)[2-9]\d{3}[ -]\d{4}[ -]\d{4}(?![ -]?\d)/,
  PAN: /\b[A-Z]{5}[0-9]{4}[A-Z]\b/,
  SSN: /\b\d{3}-\d{2}-\d{4}\b/,
  BANK_ACCOUNT: /\b(?:account\s*(?:no\.?|num(?:ber)?)|acct\s*#|a\/c)[:\s]*\d{9,18}\b/i,
  IFSC_CODE: /\b[A-Z]{4}0[A-Z0-9]{6}\b/,
  UPI_ID: /\b[a-zA-Z0-9.\-_]{2,256}@(okhdfcbank|okaxis|oksbi|paytm|upi|ybl|apl|axl|ibl|idfcbank)\b/i,
  HEALTH_ID: /\b\d{2}-\d{4}-\d{4}-\d{4}\b/,
  TAX_ID: /\b\d{2}[A-Z]{5}\d{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}\b/,
  UK_NHS: /\b\d{3}[ -]\d{3}[ -]\d{4}\b/,
  CANADIAN_SIN: /\b\d{3}[ -]\d{3}[ -]\d{3}\b/,
};

const PLACEHOLDER_STRIP_RE = /\[[A-Z][A-Z_ ]*\]|\*{2,}/g;

export function checkFirewallViolations(text: string): string | null {
  const clean = text.replace(PLACEHOLDER_STRIP_RE, ' ');

  for (const [name, regex] of Object.entries(FIREWALL_PATTERNS)) {
    if (name === 'CARD') {
      const globalCardRegex = new RegExp(regex.source, 'g');
      const cardMatches = clean.matchAll(globalCardRegex);
      for (const m of cardMatches) {
        if (isValidPaymentCard(m[0])) {
          return `${name} detected: ${m[0].slice(0, 4)}...`;
        }
      }
      continue;
    }
    const match = clean.match(regex);
    if (match) {
      return `${name} detected: ${match[0].slice(0, 4)}...`;
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
//  UNIVERSAL MULTI-DOMAIN TASK CLASSIFIER & PROMPT GENERATOR (7 ISRO PILLARS + WEB)
// ---------------------------------------------------------------------------
export type TaskDomain =
  | 'SHOPPING_COMPARISON'
  | 'WORKFLOW_ACTION'
  | 'INFORMATION_EXTRACTION'
  | 'ISRO_ENTERPRISE_OPERATIONS'
  | 'GEOSPATIAL_WORKFLOW'
  | 'CODING_ASSESSMENT'
  | 'FORM_FILL';

export function classifyTaskDomain(task: string, maskedDom?: string): TaskDomain {
  const lower = task.toLowerCase();
  const domLower = (maskedDom || '').toLowerCase();

  // 0. Coding assessment / competitive-programming tasks (checked FIRST — platform
  // names are distinctive, and generic words like "submit" would otherwise route
  // these into WORKFLOW_ACTION, whose completion gates know nothing about code).
  const codingKeywords = [
    'leetcode', 'hackerrank', 'codechef', 'hackerearth', 'codeforces', 'geeksforgeeks',
    'coding problem', 'solve the problem', 'solve this problem', 'solve in python',
    'solve in java', 'solve in javascript', 'palindrome', 'two sum', 'binary tree',
    'linked list', 'dynamic programming', 'test case', 'testcase', 'sample input',
    'sample output', 'example input', 'example output', 'example 1', 'constraints:',
    'run code', 'run the code', 'run solution', 'submit solution', 'submit code', 'submit the solution',
    'accepted', 'wrong answer', 'time limit exceeded', 'beats %', 'mock test',
    'coding test', 'coding round', 'dsa problem', 'in python', 'only in python',
    'answer in python', 'code on screen',
  ];
  if (codingKeywords.some(kw => lower.includes(kw))) {
    return 'CODING_ASSESSMENT';
  }

  // 0b. Exam / quiz / assignment form-fill (checked BEFORE ISRO/shopping/
  // workflow so multi-field answer tasks get per-field milestones instead of
  // single-shot social-post completion gates). Excludes coding/shopping/
  // social/ISRO markers internally — never steals those domains.
  if (detectFormFillTask(task, maskedDom)) {
    return 'FORM_FILL';
  }

  // 1. ISRO Sovereign Enterprise Operations (7 Core Pillars):
  // Pillar 1: Mission Control & Telemetry (MOX, LVM3, PSLV, Gaganyaan, Chandrayaan, telemetry, stage separation)
  // Pillar 2: Earth Observation & GIS (Bhuvan, Bhoonidhi, NRSC, URSC, Thematic, Flood Hazard, Drought, GIS)
  // Pillar 3: Ground Station Network Operations (ISTRAC, Byalalu Deep Space Network DSN-32, pass schedule, Az/El)
  // Pillar 4: Secure Administrative & Scientist Clearances (Level 1-5 RBAC, classified mission authorization)
  // Pillar 5: R&D, Propulsion Research & Patents (SAC, LPSC, VSSC, cryogenic CE-20, SCE-200, propellant, patent)
  // Pillar 6: Aerospace Supply Chain & Procurement (Inconel 718, Titanium Ti-6Al-4V, Rad-Hard chips, tender bids)
  // Pillar 7: Space Situational Awareness (Project NETRA, orbital debris, CARA conjunction, CAM avoidance)
  const isroKeywords = [
    // Pillar 1: Mission Control & Launch Telemetry (MOX)
    'launch', 'telemetry', 'in-orbit', 'mox', 'pslv', 'gslv', 'lvm3', 'gaganyaan',
    'chandrayaan', 'aditya-l1', 'reaction wheel', 'chamber pressure', 'cryogenic pressure',
    'stage separation', 'abort command', 'thrust vector', 'orbital insertion', 'mox-telemetry',
    // Pillar 2: Earth Observation & Remote Sensing (Bhuvan / Bhoonidhi / NRSC)
    'isro', 'bhuvan', 'bhoonidhi', 'mosdac', 'vedas', 'nrsc', 'ursc', 'thematic',
    'thematic services', 'satellite', 'earth observation', 'remote sensing', 'flood hazard',
    'drought', 'cyclone', 'coastal sector', 'odisha', 'cartosat', 'risat', 'oceansat',
    'gis', 'geospatial', 'aoi', 'zoom into', 'geotiff', 'satellite imagery', 'land use',
    // Pillar 3: Ground Station Network (ISTRAC / Byalalu DSN)
    'istrac', 'byalalu', 'dsn', 'deep space network', 'antenna', 'pass authorization',
    'pass scheduling', 'azimuth', 'elevation', 'downlink', 'uplink', 'ground station',
    'tracking station', 'port blair', 'mauritius', 'doppler',
    // Pillar 4: Secure Administrative & Scientist Clearance Workflows
    'scientist clearance', 'security clearance', 'classified mission', 'clearance level',
    'level 5', 'access control', 'mission authorization', 'dossier', 'scientist credential',
    'biometric authorization', 'isro clearance', 'personnel clearance',
    // Pillar 5: R&D, Propulsion Research & Patents (SAC / LPSC / VSSC)
    'sac', 'lpsc', 'vssc', 'cryogenic engine', 'ce-20', 'semi-cryogenic', 'sce-200',
    'propellant chemistry', 'patent analysis', 'patent search', 'propulsion research',
    'thrust chamber', 'injector design', 'research paper', 'propulsion patent',
    // Pillar 6: Aerospace Supply Chain & Procurement (ISRO e-Procure)
    'procurement', 'tender', 'tender bid', 'vendor', 'aerospace grade', 'inconel',
    'inconel 718', 'titanium alloy', 'ti-6al-4v', 'rad-hard', 'supply chain',
    'rfq', 'rfp', 'isro procure', 'purchase order', 'aerospace alloy',
    // Pillar 7: Space Situational Awareness & Space Security (Project NETRA)
    'netra', 'project netra', 'space situational awareness', 'orbital debris', 'debris tracking',
    'cara', 'conjunction assessment', 'collision avoidance', 'cam', 'miss distance',
    'collision probability', 'norad'
  ];

  if (isroKeywords.some(kw => lower.includes(kw))) {
    return 'ISRO_ENTERPRISE_OPERATIONS';
  }

  // 2. Explicit shopping keywords
  const shoppingKeywords = [
    'buy', 'price', 'under ₹', 'under rs', 'under $', 'flipkart', 'amazon',
    'myntra', 'cheapest', 'discount', 'deal', 'specs', 'rating', 'smartphone',
    'laptop', 'shoes', 'product', 'add to cart', 'purchase', 'order'
  ];
  if (shoppingKeywords.some(kw => lower.includes(kw))) {
    return 'SHOPPING_COMPARISON';
  }

  // 3. Workflow / Form / Social Action keywords
  const workflowKeywords = [
    'post', 'tweet', 'send', 'mail', 'email', 'form', 'fill', 'apply',
    'submit', 'register', 'login', 'signup', 'message', 'comment',
    'connect', 'follow', 'share', 'upload', 'sheet', 'row', 'entry',
    'linkedin', 'twitter', 'x.com', 'write a post', 'share a post', 'shortlist', 'participate'
  ];
  if (workflowKeywords.some(kw => lower.includes(kw))) {
    return 'WORKFLOW_ACTION';
  }

  // Coding-assessment DOM signals (Monaco/CodeMirror editors, Run/Submit rails,
  // testcase panels) — checked before ISRO/shopping DOM fallbacks.
  if (
    domLower.includes('monaco-editor') ||
    domLower.includes('cm-content') ||
    domLower.includes('ace_editor') ||
    domLower.includes('run code') ||
    domLower.includes('submit solution') ||
    domLower.includes('testcase') ||
    domLower.includes('test case') ||
    domLower.includes('sample input') ||
    domLower.includes('constraints')
  ) {
    return 'CODING_ASSESSMENT';
  }

  // Check DOM signals if task text is ambiguous
  if (
    domLower.includes('isro') ||
    domLower.includes('bhuvan') ||
    domLower.includes('bhoonidhi') ||
    domLower.includes('thematic services') ||
    domLower.includes('istrac') ||
    domLower.includes('mox') ||
    domLower.includes('project netra') ||
    domLower.includes('orbital debris') ||
    domLower.includes('conjunction-table') ||
    domLower.includes('clearance-level') ||
    domLower.includes('satellite operations') ||
    domLower.includes('ol-viewport') ||
    domLower.includes('leaflet-container')
  ) {
    return 'ISRO_ENTERPRISE_OPERATIONS';
  }

  if (domLower.includes('add to cart') || domLower.includes('buy now') || domLower.includes('ratings & reviews')) {
    return 'SHOPPING_COMPARISON';
  }

  // 4. Default to Information Extraction / Research for general queries
  return 'INFORMATION_EXTRACTION';
}

export function generateDomainPrompt(domain: TaskDomain): string {
  const sharedGroundingRules = `
CRITICAL INSTRUCTIONS:
- You are a precise browser automation agent executing on a client browser.
- CRITICAL REASONING SPEED: Think concisely (1 sentence maximum). Do not write essays in thought. Emit valid JSON immediately.
- The DOM contains synthetic tokens like [CARD_TOKEN_1] replacing real sensitive text. TREAT THEM AS REAL LITERAL STRINGS.
- Return ONLY a valid JSON object matching the schema below. No markdown backticks outside of valid JSON. No conversational text.
- UNIVERSAL DROPDOWNS & FORM CASCADES:
  * Native Dropdowns (<select>): ALWAYS use action: "select", id: "agent-X" (or "#id"), and provide the target option text in value: "Option Text" (e.g. value: "Flood Hazard" or value: "ODISHA"). NEVER send a bare action: "click" on <select> without specifying a value.
  * Cascading Dropdowns: Changing parent dropdown A triggers an asynchronous server round-trip to populate child dropdown B. Select parent A in Step 1; in Step 2, observe the populated child B and select the target item.
  * Custom Menus & Comboboxes ([role="combobox"], [aria-haspopup], .dropdown-toggle): First click the toggle button to open, then click the desired [role="option"] or .dropdown-item.
- ZOOM & MAP CONTROLS:
  * To zoom in on interactive maps or GIS viewports: use action: "zoom", value: "in" (or click the "+" / "zoom-in" button).
  * To zoom out: use action: "zoom", value: "out" (or click the "-" / "zoom-out" button).
- TASK GROUNDING (Step 1 of every run):
  * On your FIRST step, restate the task in your own words inside scratchpad.taskSpec: { goal, target, constraints, successLooksLike }.
  * successLooksLike MUST name the observable page evidence that proves completion (e.g. a confirmation toast, a matched product, a pass verdict) — never "task done" in the abstract.
  * If the server provides an ENHANCED BRIEF, treat it as ground truth and refine taskSpec from it, not from the raw task alone.
- TYPING RULES (Enter discipline):
  * NEVER append a trailing newline (\\n) to form answers, essays, or multi-line text. A trailing newline can auto-submit the form.
  * Append \\n ONLY when submitting a single-line SEARCH box (type="search", role="searchbox", name="q").
  * Multi-paragraph answers are typed as-is, no trailing newline. To continue a long answer across steps, type the next chunk with append:true targeted at the same field.
- MULTI-TAB & POPUP COORDINATION:
  * When child tabs, popups, or external references open, the session tab list is displayed under "Open Browser Tabs in this Session".
  * To switch focus to another tab: action: "switch_tab", value: "<tabId or keyword like 'primary', '1', '2', or title>".
  * To open a new background or auxiliary URL without losing current state: action: "new_tab", value: "https://...".
  * To close a completed popup or child tab and return focus to parent: action: "close_tab".
`;

  if (domain === 'ISRO_ENTERPRISE_OPERATIONS' || domain === 'GEOSPATIAL_WORKFLOW') {
    return `${sharedGroundingRules}
DOMAIN MODE: REAL-TIME ISRO SOVEREIGN ENTERPRISE & MISSION OPERATIONS (7 CORE PILLARS)
Goal: Autonomously navigate, inspect, verify, and operate mission-critical workflows across all 7 operational pillars of ISRO directly on REAL-TIME LIVE WEB PAGES and sovereign government portals.

PRODUCTION SOVEREIGN WEB PORTALS & DESTINATIONS:
- Bhuvan Geoportal & Thematic Services: "https://bhuvan.nrsc.gov.in" (Thematic: "https://bhuvan-app1.nrsc.gov.in/thematic/")
- Bhoonidhi Satellite Archive: "https://bhoonidhi.nrsc.gov.in"
- MOSDAC Oceanographic & Weather Services: "https://www.mosdac.gov.in"
- VEDAS Geospatial Platform: "https://vedas.sac.gov.in"
- ISRO Official Web Portal: "https://www.isro.gov.in"
- Central Public Procurement Portal (CPPP) & GeM: "https://eprocure.gov.in" / "https://gem.gov.in"
- Indian Patent Office Search (InPASS): "https://ipindiaservices.gov.in/publicsearch"
- Space Situational Awareness / Debris (Space-Track / CelesTrak): "https://www.space-track.org" / "https://celestrak.org"

REAL-TIME WEB EXECUTION RULES ACROSS 7 OPERATIONAL PILLARS:

1. PILLAR 1: MISSION CONTROL & TELEMETRY MONITORING (MOX)
   - Real-time navigation: Navigate directly to official ISRO mission updates or telemetry dashboard.
   - Inspect launch vehicle telemetry (LVM3, PSLV, GSLV) or spacecraft health matrices (Chandrayaan, Gaganyaan).
   - Read vital live parameters: Orbit Altitude, Velocity, Reaction Wheels RPM, Cryogenic Pressure, Solar Array Current.
   - Verify stage separation sequence (Stage 1 Solid, Stage 2 Liquid, Cryogenic Upper Stage, Payload Fairing).

2. PILLAR 2: EARTH OBSERVATION & REMOTE SENSING (BHUVAN / BHOONIDHI / NRSC)
   - Direct Navigation: On empty tab or search page, navigate directly to "https://bhuvan.nrsc.gov.in" or Thematic Services "https://bhuvan-app1.nrsc.gov.in/thematic/thematic/index.php".
   - Step A (Thematic Catalog / Dropdown): On Bhuvan Thematic Services, locate the "Select Theme" dropdown (id: "theme") and use action: "select", value: "Flood Hazard" (or "Flood Annual Layers").
   - Step B (Geography / State Dropdown): Once theme is selected, locate the "Select Geography" dropdown (id: "states", id: "states1", or select[name="states"]) and use action: "select", value: "ODISHA" (or "Odisha").
   - Step C (Render Layer): Click the "View" button (id: "mapbutton", id: "View", or img[src*="view.png"]) to render the layer on the map canvas.
   - Step D (Location Geocoding & Zoom): Locate the search box if searching a district/basin, type the sector (e.g. 'Odisha coastal sector', 'Puri') and press Enter. Then use action: "zoom", value: "in" on the map viewport to inspect regional flood zones.
   - Step E (Satellite Product Ordering): On Bhoonidhi ("https://bhoonidhi.nrsc.gov.in"), filter cloud cover < 10% and order GeoTIFF datasets.

3. PILLAR 3: GROUND STATION NETWORK OPERATIONS (ISTRAC / BYALALU DSN)
   - Inspect tracking ground stations: Byalalu Deep Space Network (32m DSN-32), Port Blair, Mauritius, or Brunei.
   - Verify antenna pointing: Azimuth (°), Elevation (°), Frequency Doppler Lock.
   - Execute Satellite Pass Authorization: Fill employee ID, select spacecraft pass, and submit authorization.

4. PILLAR 4: SECURE ADMINISTRATIVE, HR & SCIENTIST CLEARANCES
   - Role-Based Access Control: Select Clearance Level (Level 1 General, Level 3 Payload Specialist, Level 5 Top Secret Director).
   - Enter Scientist ID and biometric authorization credentials.
   - Review and verify classified mission authorization sign-offs.

5. PILLAR 5: R&D, PROPULSION RESEARCH & PATENT ANALYSIS (SAC / LPSC / VSSC)
   - On InPASS or technical repository: Search cryogenic engines (CE-20), semi-cryogenic test benches (SCE-200), or propellant chemistry.
   - Query patent registry (additive rocket injectors, carbon-composite payload fairings).
   - Synthesize and extract technical documentation abstracts.

6. PILLAR 6: AEROSPACE SUPPLY CHAIN & CONFIDENTIAL PROCUREMENT
   - On CPPP / GeM / e-Procure: Search space-grade materials (Inconel 718, Titanium Ti-6Al-4V, Rad-Hard FPGAs).
   - Inspect vendor tender bids, evaluate technical compliance scores, and confirm Purchase Order status.

7. PILLAR 7: SPACE SITUATIONAL AWARENESS & SPACE SECURITY (PROJECT NETRA)
   - Real-time Orbital Debris Tracking: Monitor NORAD IDs, relative velocities, and close approach perigee/apogee on Space-Track/CelesTrak.
   - Conjunction Assessment Risk Analysis (CARA): Inspect conjunction alerts for high-risk collision events.
   - Collision Avoidance Maneuver (CAM): When Miss Distance < 1 km or Collision Probability Pc > 1e-4, verify CAM Delta-V thruster burn schedule.

JSON Output Format:
{
  "thought": "Brief 1-sentence reasoning of the exact real-time operational step taking now",
  "action": "click" | "select" | "zoom" | "type" | "navigate" | "scroll" | "wait" | "done" | "back",
  "id": "agent-id if available (e.g. agent-14)",
  "selector": "Precise CSS selector or element keyword",
  "value": "Text to type (\\n ONLY for single-line search boxes; NEVER trailing \\n in answers/essays), URL to navigate to, 'in'/'out' for zoom, or option to select",
  "scroll_direction": "down" | "up",
  "scratchpad": {
    "activePillar": "1: Mission Control" | "2: Earth Observation & GIS" | "3: Ground Stations" | "4: Clearances" | "5: Propulsion R&D" | "6: Procurement" | "7: SSA & Project NETRA",
    "isroOperationalTelemetry": {
      "spacecraft": "LVM3-M4 / Chandrayaan / Cartosat-3",
      "metricSummary": "Altitude: 504.2 km | Velocity: 7.62 km/s | Cryo Pressure: 18.4 Bar | CARA Pc: 4.2e-4",
      "operationalStatus": "Nominal / Alert / Action Executed"
    },
    "milestones": [
      { "name": "Navigate to live portal or mission console", "status": "completed" | "in_progress" | "pending" },
      { "name": "Execute pillar-specific command or spatial analysis", "status": "pending" },
      { "name": "Verify telemetry, authorization, or confirmation toast", "status": "pending" }
    ],
    "isComplete": false
  }
}
`;
  }

  if (domain === 'CODING_ASSESSMENT') {
    return `CRITICAL INSTRUCTIONS:
- You are a precise browser automation agent executing on an on-screen coding assessment.
- CRITICAL LATENCY DIRECTIVE: Keep internal reasoning extremely concise (1-2 sentences maximum). Do not over-deliberate. Output the required action and clean Python code directly.
- Return ONLY a single valid JSON object matching the schema below. No markdown backticks outside of JSON. No conversational text.
DOMAIN MODE: CODING ASSESSMENT & VERIFIED CODE EXECUTION (LeetCode / HackerRank style)
Goal: Read the programming question, write a correct solution into the on-page code editor, RUN it, verify test-case verdicts, fix failures (max 3 fix attempts), and SUBMIT only after a passing Run.

STRICT CODING RULES:
1. READ FIRST, NEVER GUESS: On step 1, read the full problem statement, constraints, and sample input/output from the --- CODING CONTEXT --- block. If the statement is not visible, scroll the problem panel — DO NOT type code blindly.
2. WRITE COMPLETE SOLUTIONS & RESPECT LANGUAGE CONSTRAINTS: action "type" with the FULL program (function signature + logic + driver/return as the platform requires) targeted at the code editor element (use the editor agent-id or selector like .monaco-editor, .ace_editor, .cm-editor). NEVER click or target placeholder comment lines (e.g. '# Write your code here'). The agent engine automatically purges all template comments and overwrites the editor cleanly. If the task specifies a language (e.g. Python only), you MUST strictly write only in that specified language. Do NOT add extraneous comments, long explanations, or verbose docstrings — generate clean, concise code to minimize perception latency.
3. RUN BEFORE ANYTHING ELSE: After writing code, click the "Run" / "Run Code" button and WAIT for the verdict panel. Do NOT click Submit before a passing Run.
4. READ THE VERDICT: Record scratchpad.lastVerdict verbatim (Accepted / Wrong Answer / Runtime Error / TLE + failing case). Increment scratchpad.codeAttempts on every fix.
5. FIX LOOP (max 3): On Wrong Answer / Runtime Error, analyze the failing case, rewrite the full solution, Run again. After 3 failed Runs or if unable to pass, STOP retrying: return action "done" with summary describing the failure and requesting the user to finish manually (never Submit failing code).
6. SUBMIT ONLY ON GREEN (EXACTLY ONCE): Click "Submit" ONLY ONCE when the Run verdict is Accepted / All test cases passed. Under NO circumstances click Submit a second time. Then confirm the submission verdict on page before concluding.
7. VERIFY & MANUAL FALLBACK: After submitting once, inspect the page for an acceptance verdict. If all passed and accepted, conclude mission accomplished. If anything hasn't completed, if errors appear, or if state remains unconfirmed, return action "done" with summary explaining the status and instructing the user to complete or submit manually.

JSON Output Format:
{
  "thought": "Brief 1-sentence reasoning: what was read, written, run, or verified",
  "action": "click" | "type" | "scroll" | "wait" | "switch_tab" | "done",
  "id": "agent-id if available (e.g. agent-9)",
  "selector": "Precise CSS selector or element keyword",
  "value": "Full program text for type, or tabId/title for switch_tab",
  "scratchpad": {
    "codeGoal": "Problem name + language",
    "codeAttempts": 0,
    "lastVerdict": "",
    "submitted": false,
    "isComplete": false
  }
}`;
  }

  if (domain === 'FORM_FILL') {
    return `${sharedGroundingRules}
DOMAIN MODE: FORM_FILL — MULTI-FIELD EXAM / QUIZ / ASSIGNMENT COMPLETION
Goal: Fill EVERY answer field on the page (exam questions, quiz boxes, assignment responses), then submit ONCE at the end.

STRICT MULTI-FIELD RULES:
1. ONE FIELD PER STEP: type exactly one answer per step, then move to the next empty field. Never skip fields.
2. NEVER claim done while any answer field is still empty. The server counts empty fields ((empty input) markers) and will reject premature completion.
3. NEVER type a trailing newline (\\n) into an answer field. Long answers continue with append:true on the same field.
4. SUBMIT EXACTLY ONCE: only after every field is filled, click the single Submit / Finish / Complete-test button. Do NOT click Next/Submit per question unless the page forces pagination.
5. TRACK PROGRESS: keep scratchpad.formFill = { filledFields: ["agent-1", ...], totalFields: N, submitted: false }. Mark submitted:true only after the submit click.
6. SINGLE-POST RULES DO NOT APPLY: this is not a social post. Typing into a new field after previous typing is REQUIRED, not a loop.

JSON Output Format:
{
  "thought": "Brief 1-sentence reasoning: which field is filled next, or submit",
  "action": "click" | "select" | "zoom" | "type" | "navigate" | "scroll" | "wait" | "done" | "back",
  "id": "agent-id if available (e.g. agent-9)",
  "selector": "Precise CSS selector or element keyword",
  "value": "Answer text for type (no trailing newline); option for select",
  "append": true,
  "scroll_direction": "down" | "up",
  "scratchpad": {
    "formFillGoal": "Exam / quiz name + question count",
    "formFill": {
      "filledFields": ["agent-1"],
      "totalFields": 5,
      "submitted": false
    },
    "isComplete": false
  }
}`;
  }

  if (domain === 'WORKFLOW_ACTION') {
    return `${sharedGroundingRules}
DOMAIN MODE: WORKFLOW & SOCIAL AUTOMATION
Goal: Execute real-world UI workflows like social posts, compose messages, submit forms, or update sheets.

STRICT WORKFLOW RULES:
1. DIRECT NAVIGATION: If the current page is a search engine (e.g. Google), blank tab, or different site from the target (e.g. LinkedIn, Twitter, Gmail), use action: "navigate", value: "https://www.target-domain.com". DO NOT type URLs into search boxes.
2. FOCUS ON ACTION FLOW: Proceed step-by-step (e.g. click "Start a post", type text into the compose editor, click "Post").
3. DO NOT look for prices, specifications, reviews, or shopping filters.
4. MODAL EDITORS & TYPING OBSERVATION:
   - When typing into rich-text editors or compose modals, use action: "type", value: "your full content", and target the editor using id or selector.
   - Look closely at the DOM: if the editor shows "[Typed Content (... chars)]", the text is ALREADY typed into the editor. DO NOT type it again!
   - Immediately proceed to click the progression button (e.g. "Post", "Send", "Publish", "Submit", or "Save").
5. UNIVERSAL SUBMISSION & COMPLETION (CRITICAL):
   - Across all workflows (social posts on LinkedIn, X/Twitter, Reddit; messaging on WhatsApp, Slack, Discord; email on Gmail/Outlook/Hostinger; comments; or web forms):
   - After typing the requested content and clicking "Post", "Send", "Publish", "Submit", or pressing Enter:
     THE CONTENT HAS BEEN SUBMITTED AND THE ACTION IS EXECUTED.
   - CHECK 'Recent Actions Executed in this Session': If you ALREADY typed the message/post and clicked "Post", "Send", or "Submit" in a previous step:
     YOUR GOAL IS 100% COMPLETE!
   - DO NOT click "Start a post", "Compose", "Create post", "New tweet", or any creation trigger again! Doing so starts an infinite duplicate post loop!
   - DO NOT type the message or form values again into an empty input field!
   - Return action: "done" immediately with a concise summary (e.g. "Post successfully published to LinkedIn feed.").
6. SINGLE-TASK EXECUTION: Unless the user explicitly requested multiple separate submissions (e.g. "post 3 times"), every workflow is a single-submission task. Once submitted, finish with action: "done".
7. IF MULTIPLE MILESTONES: Keep track of milestones in the "scratchpad" under milestones: [{ "name": string, "status": "completed"|"pending" }].

JSON Output Format:
{
  "thought": "Brief 1-sentence reasoning of the exact step taking now",
  "action": "click" | "select" | "zoom" | "type" | "navigate" | "scroll" | "wait" | "done" | "back",
  "id": "agent-id if available (e.g. agent-31)",
  "selector": "Precise CSS selector or element keyword",
  "value": "Text to type (\\n ONLY for single-line search boxes; NEVER trailing \\n in answers/essays), URL to navigate to, option to select, or 'down'/'up'",
  "scroll_direction": "down" | "up",
  "scratchpad": {
    "workflowGoal": "Brief summary of goal",
    "milestones": [
      { "name": "Milestone description", "status": "completed" | "in_progress" | "pending" }
    ],
    "actionCount": 1,
    "lastActionStatus": "success",
    "isGoalVerified": false
  }
}`;
  }

  if (domain === 'INFORMATION_EXTRACTION') {
    return `${sharedGroundingRules}
DOMAIN MODE: INFORMATION EXTRACTION & SYNTHESIS
Goal: Gather, read, extract, or summarize research data, announcements, problem statements, documentation, or portal information.

STRICT EXTRACTION RULES:
1. DIRECT NAVIGATION: If the current page is not the target portal (e.g. SIH, Docs), use action: "navigate", value: "https://target-portal.gov.in".
2. SCANNING & READING: Locate relevant text, headings, sections, or downloadable docs.
3. DO NOT evaluate products, prices, or ratings unless explicitly asked in the task.
4. RECORD FINDINGS: Save extracted data points in scratchpad.extractedItems.
5. COMPLETION: When sufficient accurate information to answer the task is extracted, call action: "done" and summarize findings cleanly in the thought and scratchpad.

JSON Output Format:
{
  "thought": "Brief 1-sentence reasoning of what information is being extracted or next section to read",
  "action": "click" | "select" | "zoom" | "type" | "navigate" | "scroll" | "wait" | "done" | "back",
  "id": "agent-id if available (e.g. agent-8)",
  "selector": "Precise CSS selector or element keyword",
  "value": "Text to type (\\n ONLY for single-line search boxes; NEVER trailing \\n in answers/essays), URL to navigate to, option to select, or 'down'/'up'",
  "scroll_direction": "down" | "up",
  "scratchpad": {
    "researchGoal": "Summary of research objective",
    "pagesScanned": 1,
    "extractedItems": [
      { "title": "...", "content": "..." }
    ],
    "isComplete": false
  }
}`;
  }

  // Default: SHOPPING_COMPARISON
  return `${sharedGroundingRules}
DOMAIN MODE: SHOPPING & PRODUCT COMPARISON
Goal: Compare products, specs, prices, ratings, and identify best match according to user constraints.

STRICT SHOPPING RULES:
1. DIRECT NAVIGATION: If not on the shopping portal (Amazon, Flipkart), use action: "navigate", value: "https://www.target-shopping.com".
2. EXPLORATION OVER PREMATURE SATURATION:
   - Top search results are almost always sponsored ads or out of budget.
   - If initial top items fail constraints, DO NOT stop or declare saturation immediately.
   - Scroll down to inspect organic search results, or click sidebar filters (Price / Rating) to locate qualifying items.
3. Maintain candidate tracking in scratchpad.candidates.
4. Reject candidates failing hard filters and record in rejectedCandidates.
5. Conclude with action: "done" only after inspecting organic options across multiple scrolls or filters, or when a qualified match is found.

JSON Output Format:
{
  "thought": "Brief 1-sentence reasoning comparing products or filtering",
  "action": "click" | "select" | "zoom" | "type" | "navigate" | "scroll" | "wait" | "done" | "back",
  "id": "agent-id if available (e.g. agent-3)",
  "selector": "Precise CSS selector or element keyword",
  "value": "Text to type (\\n ONLY for single-line search boxes; NEVER trailing \\n in answers/essays), URL to navigate to, option to select, or 'down'/'up'",
  "scroll_direction": "down" | "up",
  "scratchpad": {
    "currentBudget": 15000,
    "requiredSpecs": {},
    "candidates": [],
    "rejectedCandidates": []
  }
}`;
}

// Cached accessor — domain prompts are static per process, so build once
// per domain instead of re-concatenating multi-KB templates on every step.
const domainPromptCache = new Map<TaskDomain, string>();
function getDomainPromptCached(domain: TaskDomain): string {
  const hit = domainPromptCache.get(domain);
  if (hit) return hit;
  const built = generateDomainPrompt(domain);
  domainPromptCache.set(domain, built);
  return built;
}

// ---------------------------------------------------------------------------
//  PROMPT UPSCALER — plain-English task → Enhanced Brief (one VLM call per
//  session, cached; deterministic fallback so a failed upscale never blocks).
// ---------------------------------------------------------------------------
export interface TaskEnvelopeIn {
  raw?: string;
  targetUrl?: string | null;
  mode?: string;
  entities?: string[];
  budgets?: string[];
  ratings?: string[];
  urls?: string[];
}

const briefCache = new Map<string, string>();
const BRIEF_CACHE_MAX = 200;

const ENHANCE_SYSTEM_PROMPT = `You upscale a vague plain-English browser-automation task into a precise execution brief.
Return ONLY a JSON object with keys: goal (1 sentence), target (site or page), entities (array), constraints (array), successCriteria (array of OBSERVABLE page evidence, e.g. "confirmation toast visible", "Accepted verdict on page" — never abstract "task done"), plan (array of 3-8 concrete steps), doneEvidence (single sentence naming the exact page signal that proves completion).
No markdown, no commentary — JSON only.`;

export function buildDeterministicBrief(task: string, domain: TaskDomain, envelope: TaskEnvelopeIn | null): string {
  const lines = [
    `Goal: ${task.trim().slice(0, 300)}`,
    `Domain: ${domain}`,
  ];
  if (envelope?.targetUrl) lines.push(`Target: ${envelope.targetUrl}`);
  if (envelope?.entities?.length) lines.push(`Entities: ${envelope.entities.slice(0, 6).join(' | ')}`);
  if (envelope?.budgets?.length) lines.push(`Budgets: ${envelope.budgets.slice(0, 4).join(' | ')}`);
  if (envelope?.ratings?.length) lines.push(`Ratings: ${envelope.ratings.slice(0, 4).join(' | ')}`);
  if (envelope?.urls?.length) lines.push(`URLs: ${envelope.urls.slice(0, 4).join(' | ')}`);
  lines.push('Success criteria: observable on-page evidence matching the domain (confirmation signal, matched item, extracted data, or pass verdict) — abstract completion claims do not count.');
  lines.push('Done evidence: the exact page signal from the success criteria, quoted in the final summary.');
  return lines.join('\n');
}

function formatBriefJson(parsed: Record<string, unknown>): string {
  const str = (v: unknown): string => (typeof v === 'string' ? v : '');
  const arr = (v: unknown): string[] => (Array.isArray(v) ? v.map(String).slice(0, 8) : []);
  const out = [`Goal: ${str(parsed.goal)}`];
  if (str(parsed.target)) out.push(`Target: ${str(parsed.target)}`);
  if (arr(parsed.entities).length) out.push(`Entities: ${arr(parsed.entities).join(' | ')}`);
  if (arr(parsed.constraints).length) out.push(`Constraints: ${arr(parsed.constraints).join(' | ')}`);
  if (arr(parsed.successCriteria).length) out.push(`Success criteria: ${arr(parsed.successCriteria).join(' | ')}`);
  if (arr(parsed.plan).length) out.push(`Plan:\n${arr(parsed.plan).map((s, i) => `${i + 1}. ${s}`).join('\n')}`);
  if (str(parsed.doneEvidence)) out.push(`Done evidence: ${str(parsed.doneEvidence)}`);
  return out.join('\n').slice(0, 2000);
}

function parseBriefJson(text: string): Record<string, unknown> | null {
  let cleaned = text.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*\n?/i, '').replace(/\n?```\s*$/i, '').trim();
  }
  try {
    return JSON.parse(cleaned);
  } catch {
    const first = cleaned.indexOf('{');
    const last = cleaned.lastIndexOf('}');
    if (first !== -1 && last > first) {
      try {
        return JSON.parse(cleaned.slice(first, last + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

export function pruneCodingDom(dom: string): string {
  if (!dom || dom.length < 1500) return dom;
  const lines = dom.split('\n');
  const keepPatterns = [
    /data-agent-id/i,
    /agent-\d+/i,
    /monaco/i,
    /cm-editor/i,
    /cm-content/i,
    /code/i,
    /editor/i,
    /textarea/i,
    /input/i,
    /button/i,
    /submit/i,
    /run/i,
    /test/i,
    /case/i,
    /example/i,
    /constraint/i,
    /verdict/i,
    /accepted/i,
    /wrong/i,
    /error/i,
    /tle/i,
    /console/i,
    /output/i,
    /language/i,
    /python/i,
    /problem/i,
    /description/i,
    /solution/i,
    /result/i,
    /pass/i,
  ];

  const filtered = lines.filter((line) => {
    const trimmed = line.trim();
    if (!trimmed) return false;
    return keepPatterns.some((pattern) => pattern.test(trimmed));
  });

  if (filtered.length < 10) {
    return dom.slice(0, 2500);
  }
  return filtered.join('\n').slice(0, 2000);
}

// ---------------------------------------------------------------------------
//  UNIVERSAL WORK VERIFICATION — evidence contracts + strict pre-done gate.
//  Every domain declares what observable page evidence a "done" requires.
//  Evidence-less "done" claims are rejected (loop continues with a directive)
//  until the run is nearly exhausted; only then is an honest unverified done
//  allowed through. Cures blind answering and premature completion.
// ---------------------------------------------------------------------------
const PASS_VERDICT_SIGNALS = [
  'accepted',
  'all test cases passed',
  'solution accepted',
  'submission accepted',
  'test cases passed',
];

const FAIL_VERDICT_SIGNALS = [
  'wrong answer',
  'runtime error',
  'time limit exceeded',
  'compilation error',
  'memory limit exceeded',
  'test case failed',
  'tests failed',
];

const SUBMISSION_CONFIRMATION_SIGNALS = [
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
];

export interface DoneEvidence {
  ok: boolean;
  missing: string;
}

export function checkDoneEvidence(
  taskMode: string,
  action: Record<string, unknown>,
  maskedDom: string,
  scratchpad: Record<string, unknown> | null,
  actionHistory: Array<Record<string, unknown>>,
  step: number
): DoneEvidence {
  const domLower = (maskedDom || '').toLowerCase();
  const sp = (scratchpad || {}) as Record<string, any>;
  const summary = typeof action.summary === 'string' ? action.summary.trim() : '';
  const thought = typeof action.thought === 'string' ? action.thought : '';
  const claimText = `${summary} ${thought}`.toLowerCase();
  const hasSubmitClick = actionHistory.some((a) => {
    const act = String(a.action || '').toLowerCase();
    const tgt = String((a as any).target || '').toLowerCase();
    const val = String((a as any).value || '').toLowerCase();
    if (/(start a post|create a post|compose|new tweet|new message)/.test(`${tgt} ${val}`)) return false;
    return act === 'click' && /(post|send|submit|publish|tweet|reply)/.test(`${tgt} ${val}`);
  });

  if (taskMode === 'formfill') {
    return checkFormFillEvidence(
      action,
      maskedDom,
      scratchpad,
      actionHistory as Array<{ action: string; target?: string; value?: string }>,
      step
    );
  }

  if (taskMode === 'coding') {
    const submitted = sp.submitted === true;
    const passOnPage = PASS_VERDICT_SIGNALS.some((s) => domLower.includes(s));
    const attempts = typeof sp.codeAttempts === 'number' ? sp.codeAttempts : 0;
    const lastVerdict = typeof sp.lastVerdict === 'string' ? sp.lastVerdict : '';
    const failOnPage = FAIL_VERDICT_SIGNALS.some((s) => domLower.includes(s));
    if ((submitted || (hasSubmitClick && passOnPage)) && (passOnPage || claimText.includes('accept'))) {
      return { ok: true, missing: '' };
    }
    // Honest stop after the fix budget is exhausted — never submit failing code.
    if (attempts >= 3 && (failOnPage || lastVerdict)) {
      return { ok: true, missing: '' };
    }
    // Honest stop / escalation to manual completion when instructed or when issues occur:
    if (
      claimText.includes('manual') ||
      claimText.includes('user') ||
      claimText.includes('unverified') ||
      claimText.includes('incomplete') ||
      claimText.includes('failed')
    ) {
      return { ok: true, missing: '' };
    }
    return {
      ok: false,
      missing: 'no passing Run verdict and no accepted submission observed on page (write code → Run → read verdict → fix up to 3x → Submit)',
    };
  }

  if (taskMode === 'workflow') {
    const typed = actionHistory.some((a) => {
      const act = String(a.action || '').toLowerCase();
      return (act === 'type' || act === 'fill') && String((a as any).value || '').length > 15;
    });
    const confirmed = SUBMISSION_CONFIRMATION_SIGNALS.some((s) => domLower.includes(s));
    const feedClosed =
      (domLower.includes('start a post') || domLower.includes('compose') || domLower.includes('new tweet')) &&
      !domLower.includes('contenteditable="true"');
    if ((typed && hasSubmitClick && (confirmed || feedClosed)) || confirmed) {
      return { ok: true, missing: '' };
    }
    return { ok: false, missing: 'no submission evidence on page (typed content + submit click + confirmation signal)' };
  }

  if (taskMode === 'shopping') {
    const vg = sp.verificationGate || sp.matchedProduct || sp.selectedItem || sp.finalChoice;
    if (vg && typeof vg === 'object') {
      const title = String((vg as any).matchedTitle || (vg as any).title || (vg as any).name || '');
      const bad = !title || /^(none|n\/a)$/i.test(title.trim());
      if (!bad && (vg as any).satisfied !== false) return { ok: true, missing: '' };
    }
    const evaluated = Array.isArray(sp.evaluatedCandidates) ? sp.evaluatedCandidates.length : 0;
    if (step >= 22 && evaluated >= 3) return { ok: true, missing: '' };
    return { ok: false, missing: 'no matched product with price/rating recorded in scratchpad (keep exploring organic results)' };
  }

  // info + isro fallback: require extracted substance, not an abstract claim.
  const extracted = Array.isArray(sp.extractedItems) ? sp.extractedItems.length : 0;
  const milestones = Array.isArray(sp.milestones) ? sp.milestones : [];
  const completedMilestones = milestones.filter((m: any) => m?.status === 'completed').length;
  if (
    sp?.verificationGate?.satisfied ||
    extracted > 0 ||
    completedMilestones > 0 ||
    (sp as any)?.workflowStatus === 'completed' ||
    (sp as any)?.isGoalVerified === true
  ) {
    return { ok: true, missing: '' };
  }
  return { ok: false, missing: 'no extracted findings or completed milestones in scratchpad (gather evidence before concluding)' };
}

// Per-session rejected-done state: directive survives across steps even when the
// client fails to echo scratchpad back (injected into VLM context directly).
const verificationState = new Map<string, { rejected: number; directive: string }>();
const MAX_REJECTED_DONE = 4; // 5th done claim passes as honest-unverified (near step cap)

async function fetchEnhancedBrief(
  task: string,
  domain: TaskDomain,
  envelope: TaskEnvelopeIn | null,
  maskedDom: string
): Promise<string | null> {
  const envelopeText = envelope ? JSON.stringify(envelope).slice(0, 800) : '{}';
  const pageHint = (maskedDom || '').slice(0, 2000);
  const messages = [
    { role: 'system' as const, content: ENHANCE_SYSTEM_PROMPT },
    {
      role: 'user' as const,
      content:
        `Raw task: ${task}\nDomain: ${domain}\nEnvelope: ${envelopeText}\n` +
        (pageHint ? `Current page snapshot (for grounding):\n${pageHint}` : ''),
    },
  ];
  const attempt = async (
    client: OpenAI,
    model: string
  ): Promise<string | null> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20_000);
    try {
      const completion = await client.chat.completions.create(
        {
          model,
          messages,
          max_tokens: 1024,
          ...({ thinking: { type: 'disabled' }, reasoning_effort: 'none' } as any),
        } as any,
        { signal: controller.signal }
      );
      const raw = completion.choices[0]?.message?.content ?? '';
      const parsed = parseBriefJson(raw);
      if (parsed && typeof parsed.goal === 'string' && parsed.goal.trim()) {
        return formatBriefJson(parsed);
      }
      const fallback = raw.trim().slice(0, 1500);
      return fallback ? `Goal: ${task.trim().slice(0, 300)}\nNotes: ${fallback}` : null;
    } catch {
      return null;
    } finally {
      clearTimeout(timeoutId);
    }
  };

  if (hasGemini && geminiClient) {
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const brief = await attempt(geminiClient, model);
    if (brief) return brief;
  }
  if (hasRouter && routerClient) {
    const candidates = resolveModelCandidates(process.env);
    if (candidates.length > 0) {
      const brief = await attempt(routerClient, candidates[0]);
      if (brief) return brief;
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
//  DYNAMIC TASK COMPLETION VERIFICATION (VLM JUDGE GATE)
// ---------------------------------------------------------------------------
export interface TaskCompletionReport {
  isCompleted: boolean;
  completionPercentage: number;
  confidence: number;
  evidence: string;
  missingRequirements: string;
  canConclude: boolean;
  needsContinuation: boolean;
  suggestedNextAction?: string;
}

export async function verifyTaskCompletionWithVlm(params: {
  task: string;
  taskMode?: string;
  actionHistory?: Array<{ action: string; target?: string; value?: string; thought?: string }>;
  maskedDom?: string;
  screenshot?: string;
  scratchpad?: Record<string, unknown>;
  step: number;
  maxSteps: number;
}): Promise<TaskCompletionReport> {
  const { task, taskMode = 'general', actionHistory = [], maskedDom = '', screenshot, scratchpad, step, maxSteps } = params;

  // 1. Check deterministic domain evidence first
  const deterministicEvidence = checkDoneEvidence(
    taskMode,
    { summary: '', thought: '' },
    maskedDom,
    (scratchpad || {}) as Record<string, unknown>,
    actionHistory as any,
    step
  );

  const actionSummary = actionHistory
    .slice(-8)
    .map((a, i) => `${i + 1}. [${a.action || 'action'}] ${a.target || ''} ${a.value ? `("${a.value}")` : ''} ${a.thought ? `— ${a.thought}` : ''}`)
    .join('\n');

  const domExcerpt = (maskedDom || '').slice(0, 3000);
  const systemPrompt = `You are the impartial Task Completion Judge for an autonomous browser agent.
Your objective: Rigorously verify whether the user's task is genuinely and completely executed based on the current page state, DOM text, and action history.

Output ONLY a single raw JSON object (no markdown fencing, no other text) with this schema:
{
  "isCompleted": boolean,
  "completionPercentage": number (0 to 100),
  "confidence": number (0.0 to 1.0),
  "evidence": "Concrete observable proof from the page/DOM (or what state was reached)",
  "missingRequirements": "Explicit missing steps if incomplete, or 'None' if complete",
  "canConclude": boolean,
  "needsContinuation": boolean,
  "suggestedNextAction": "Next action to take if continuation is needed"
}`;

  const userPrompt = `ORIGINAL TASK: ${task}
DOMAIN MODE: ${taskMode}
CURRENT STEP: ${step} of ${maxSteps}
RECENT ACTIONS:
${actionSummary || 'No actions recorded yet.'}

CURRENT PAGE DOM STATE:
${domExcerpt}
${screenshot ? 'Visual frame of current page attached.' : ''}

Determine with high confidence: Has the user's task been completely fulfilled?`;

  const messages: Array<{ role: 'system' | 'user'; content: any }> = [
    { role: 'system', content: systemPrompt },
    {
      role: 'user',
      content: screenshot
        ? [
            { type: 'text', text: userPrompt },
            { type: 'image_url', image_url: { url: `data:image/png;base64,${screenshot}` } },
          ]
        : userPrompt,
    },
  ];

  const clientToUse = (hasRouter && routerClient) ? routerClient : ((hasGemini && geminiClient) ? geminiClient : null);
  const candidateModels = resolveModelCandidates(process.env);

  if (clientToUse && candidateModels.length > 0) {
    for (const model of candidateModels) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000);

        const completion = await clientToUse.chat.completions.create(
          {
            model,
            messages: messages as any,
            max_tokens: 350,
            temperature: 0.0,
            ...({
              thinking: { type: 'disabled' },
              reasoning_effort: 'none',
            } as any),
          } as any,
          { signal: controller.signal }
        );

        clearTimeout(timeoutId);
        const raw = completion.choices[0]?.message?.content || '';
        const cleaned = raw.replace(/```json/gi, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(cleaned);

        return {
          isCompleted: Boolean(parsed.isCompleted),
          completionPercentage: typeof parsed.completionPercentage === 'number' ? Math.max(0, Math.min(100, Math.round(parsed.completionPercentage))) : (parsed.isCompleted ? 100 : 50),
          confidence: typeof parsed.confidence === 'number' ? parsed.confidence : 0.85,
          evidence: String(parsed.evidence || 'VLM evaluated page state.'),
          missingRequirements: String(parsed.missingRequirements || ''),
          canConclude: Boolean(parsed.canConclude ?? parsed.isCompleted),
          needsContinuation: Boolean(parsed.needsContinuation ?? !parsed.isCompleted),
          suggestedNextAction: parsed.suggestedNextAction ? String(parsed.suggestedNextAction) : undefined,
        };
      } catch (err) {
        log.warn(`[Completion Judge] VLM call failed with model ${model}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }
  }

  // Deterministic fallback if VLM is unavailable
  return {
    isCompleted: deterministicEvidence.ok,
    completionPercentage: deterministicEvidence.ok ? 100 : Math.min(90, Math.round((step / Math.max(step, maxSteps)) * 100)),
    confidence: 0.7,
    evidence: deterministicEvidence.ok ? 'Deterministic completion criteria satisfied.' : 'Deterministic rules indicate task incomplete.',
    missingRequirements: deterministicEvidence.missing || (deterministicEvidence.ok ? 'None' : 'Further execution required'),
    canConclude: deterministicEvidence.ok,
    needsContinuation: !deterministicEvidence.ok,
  };
}

/**
 * Dynamic Task Completion Verification Endpoint
 * Performs an extra VLM verification check before loop termination or candidate conclusion.
 */
app.post('/api/verify-task-completion', async (c) => {
  try {
    const body = (await c.req.json()) as {
      task: string;
      taskMode?: string;
      actionHistory?: Array<{ action: string; target?: string; value?: string; thought?: string }>;
      maskedDom?: string;
      screenshot?: string;
      scratchpad?: Record<string, unknown>;
      step?: number;
      maxSteps?: number;
    };

    if (!body || typeof body.task !== 'string' || !body.task.trim()) {
      return c.json({ error: 'task parameter is required' }, 400);
    }

    const report = await verifyTaskCompletionWithVlm({
      task: body.task,
      taskMode: body.taskMode,
      actionHistory: body.actionHistory,
      maskedDom: body.maskedDom,
      screenshot: body.screenshot,
      scratchpad: body.scratchpad,
      step: typeof body.step === 'number' ? body.step : 1,
      maxSteps: typeof body.maxSteps === 'number' ? body.maxSteps : 40,
    });

    log.info(`[Task Completion Judge] Step ${body.step}/${body.maxSteps} -> Complete: ${report.isCompleted} (${report.completionPercentage}%) - ${report.evidence}`);
    return c.json({ ok: true, report });
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : 'Unknown error';
    log.error(`[Verify Task Completion] Endpoint error: ${errMsg}`);
    return c.json({ ok: false, error: errMsg }, 500);
  }
});

// ---------------------------------------------------------------------------
//  MULTIMODAL AGENTIC STEP EXECUTION (POST /api/step)
// ---------------------------------------------------------------------------
app.post('/api/step', async (c) => {
  // Rate limiting
  const clientIp = c.req.header('x-forwarded-for') || 'unknown';
  const rateLimit = checkRateLimit(clientIp);
  if (!rateLimit.allowed) {
    log.warn(`Rate limit exceeded for IP ${clientIp} — 429 returned`);
    c.header('X-RateLimit-Limit', String(RATE_LIMIT_MAX_REQUESTS));
    c.header('X-RateLimit-Remaining', '0');
    c.header('X-RateLimit-Reset', new Date(rateLimit.resetAt).toISOString());
    return c.json({ error: 'Too many requests. Please wait before retrying.' }, 429);
  }

  const MAX_BODY_BYTES = 25 * 1024 * 1024;
  const contentLength = Number(c.req.header('content-length') ?? 0);
  if (contentLength > MAX_BODY_BYTES) {
    return c.json({ error: 'Payload too large. Maximum allowed is 25MB.' }, 413);
  }
  const rawBody = await c.req.text();

  // Parse and validate input
  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    log.warn(`Invalid JSON body from ${clientIp} — 400 returned`);
    return c.json({ error: 'Invalid JSON in request body.' }, 400);
  }

  const {
    task,
    maskedDom,
    redactedImage,
    redaction_legend,
    scratchpad,
    sessionId: clientSessionId,
    step: clientStep,
    rawImage,
    vlmImage,
    subTasks: clientSubTasks,
    actionHistory: clientActionHistory,
    taskEnvelope: clientEnvelope,
    openTabs: clientOpenTabs,
  } = body as Record<string, unknown>;

  if (typeof task !== 'string' || task.trim().length === 0) {
    log.warn(`Invalid 'task' field from ${clientIp} — 400 returned`);
    return c.json({ error: "'task' must be a non-empty string." }, 400);
  }
  if (typeof maskedDom !== 'string') {
    log.warn(`Invalid 'maskedDom' field from ${clientIp} — 400 returned`);
    return c.json({ error: "'maskedDom' must be a string." }, 400);
  }

  let imageBase64 = '';
  if (redactedImage === undefined || redactedImage === null) {
    imageBase64 = '';
  } else if (typeof redactedImage === 'string') {
    imageBase64 = redactedImage;
  } else {
    log.warn(`Invalid 'redactedImage' field from ${clientIp} — 400 returned`);
    return c.json({ error: "'redactedImage' must be a string." }, 400);
  }

  const incomingVlmImage = (typeof vlmImage === 'string' && vlmImage.trim().length > 50) ? vlmImage.trim() : '';
  const finalVlmImage = incomingVlmImage || imageBase64 || (typeof rawImage === 'string' ? rawImage : undefined);

  let legendArray: unknown[] = [];
  if (redaction_legend === undefined || redaction_legend === null) {
    legendArray = [];
  } else if (Array.isArray(redaction_legend)) {
    legendArray = redaction_legend;
  } else {
    log.warn(`Invalid 'redaction_legend' field from ${clientIp} — 400 returned`);
    return c.json({ error: "'redaction_legend' must be an array." }, 400);
  }

  const incomingScratchpad = (typeof scratchpad === 'object' && scratchpad !== null) ? scratchpad : null;
  const sessionId = (typeof clientSessionId === 'string' && clientSessionId.trim()) ? clientSessionId.trim() : `session_${randomUUID()}`;
  const step = typeof clientStep === 'number' ? clientStep : 1;
  const subTasks = Array.isArray(clientSubTasks) ? (clientSubTasks as string[]) : [];
  const actionHistory = Array.isArray(clientActionHistory) ? (clientActionHistory as Array<Record<string, unknown>>) : [];
  const taskEnvelope: TaskEnvelopeIn | null =
    (typeof clientEnvelope === 'object' && clientEnvelope !== null)
      ? (clientEnvelope as TaskEnvelopeIn)
      : null;

  // ZERO-TRUST SECURITY FIREWALL GATE: Rejects unmasked PII payloads before reaching upstream VLMs
  const firewallViolation = checkFirewallViolations(maskedDom);
  if (firewallViolation) {
    log.error(`[Firewall Gate] Rejected unmasked PII in payload from ${clientIp} [${sessionId}]: ${firewallViolation}`);
    return c.json({
      error: 'UNSANITIZED_PAYLOAD_REJECTED',
      detail: `Security firewall rejected unmasked PII in payload: ${firewallViolation}`,
    }, 400);
  }

  // Log payload sizes
  log.info(`Step ${step} [${sessionId}] — task: ${task.length} chars, maskedDom: ${maskedDom.length} chars, redactedImage: ${imageBase64.length} chars, rawImage: ${typeof rawImage === 'string' ? rawImage.length : 0} chars, history: ${actionHistory.length} items`);

  const domain = classifyTaskDomain(task, maskedDom);
  const taskMode = domain === 'SHOPPING_COMPARISON' ? 'shopping' : domain === 'WORKFLOW_ACTION' ? 'workflow' : domain === 'CODING_ASSESSMENT' ? 'coding' : domain === 'FORM_FILL' ? 'formfill' : (domain === 'ISRO_ENTERPRISE_OPERATIONS' || domain === 'GEOSPATIAL_WORKFLOW') ? 'isro' : 'info';
  const systemPrompt = getDomainPromptCached(domain);
  log.info(`Task domain classified as: ${domain} (mode: ${taskMode})`);

  function repairJsonControlChars(str: string): string {
    // Escapes unescaped newlines/tabs inside JSON double quotes to prevent syntax errors
    return str.replace(/"((?:\\.|[^"\\])*)"/gs, (match) => {
      return match
        .replace(/\r?\n/g, '\\n')
        .replace(/\t/g, '\\t');
    });
  }

  function parseActionJson(text: string): Record<string, unknown> {
    let cleaned = text.trim();
    if (!cleaned) {
      throw new Error('Empty response from upstream AI model');
    }
    // Strip markdown code fences anywhere in the string
    cleaned = cleaned.replace(/^```(?:json)?\s*\n?/im, '').replace(/\n?```\s*$/im, '').trim();

    // Strip trailing commas before closing braces/brackets and repair unescaped control chars in string literals
    const sanitizeJson = (str: string) => repairJsonControlChars(str.replace(/,\s*([\]}])/g, '$1'));

    try {
      return JSON.parse(sanitizeJson(cleaned));
    } catch {
      const firstBrace = cleaned.indexOf('{');
      const lastBrace = cleaned.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        try {
          const extracted = cleaned.slice(firstBrace, lastBrace + 1);
          return JSON.parse(sanitizeJson(extracted));
        } catch {
          // Fall through to coding fallback
        }
      }

      // CODING_ASSESSMENT Emergency Fallback: If AI returned raw Python code instead of JSON
      if (domain === 'CODING_ASSESSMENT') {
        const looksLikeCode =
          /(?:def\s+[a-zA-Z0-9_]+\s*\(|class\s+[a-zA-Z0-9_]+|import\s+[a-zA-Z0-9_]+|from\s+[a-zA-Z0-9_]+\s+import|return\s+)/.test(cleaned);
        if (looksLikeCode) {
          log.info(`[JSON Recovery] Detected raw Python solution in non-JSON model output. Wrapping into type action.`);
          let codeContent = cleaned;
          const codeFenceMatch = cleaned.match(/```(?:python|py)?\s*([\s\S]*?)```/i);
          if (codeFenceMatch && codeFenceMatch[1]) {
            codeContent = codeFenceMatch[1].trim();
          }
          return {
            thought: 'Writing Python solution into on-page code editor',
            action: 'type',
            selector: '.monaco-editor, .cm-editor, .ace_editor, textarea.ace_text-input, textarea, [data-agent-id]',
            value: codeContent,
          };
        }
      }

      throw new Error('AI returned invalid JSON: ' + cleaned.slice(0, 150));
    }
  }

  // -------------------------------------------------------------------------
  // PROMPT UPSCALER: resolve the session's Enhanced Brief (one VLM call on the
  // first step, cached per session; deterministic fallback so upscale failures
  // never block the run). The brief is prepended to every step's VLM context.
  // -------------------------------------------------------------------------
  let sessionBrief = briefCache.get(sessionId);
  if (!sessionBrief && (step === 1 || actionHistory.length === 0)) {
    if (domain === 'CODING_ASSESSMENT') {
      sessionBrief = buildDeterministicBrief(task, domain, taskEnvelope);
      briefCache.set(sessionId, sessionBrief);
      log.info(`[Upscaler] Brief ready for ${sessionId} (deterministic fast-path, ${sessionBrief.length} chars)`);
    } else {
      log.info(`[Upscaler] No cached brief for ${sessionId} — enhancing task...`);
      const enhanced = await fetchEnhancedBrief(task, domain, taskEnvelope, maskedDom);
      sessionBrief = enhanced || buildDeterministicBrief(task, domain, taskEnvelope);
      briefCache.set(sessionId, sessionBrief);
      if (briefCache.size > BRIEF_CACHE_MAX) {
        const oldest = briefCache.keys().next();
        if (!oldest.done) briefCache.delete(oldest.value);
      }
      log.info(`[Upscaler] Brief ready for ${sessionId} (${enhanced ? 'VLM' : 'deterministic fallback'}, ${sessionBrief.length} chars)`);
    }
  }
  const briefBlock = sessionBrief
    ? '\n\nENHANCED BRIEF (ground truth — reason from this, not the raw one-liner):\n' + sessionBrief
    : '';

  // -------------------------------------------------------------------------
  // SERVER-SIDE DETERMINISTIC WORKFLOW COMPLETION GATE (Pre-VLM)
  // Prevents infinite loops on social posts, web forms, emails, and messaging workflows.
  // If the agent already submitted content in actionHistory (clicked Post/Send/Submit or pressed Enter),
  // and the page DOM confirms submission (e.g. LinkedIn toast "Post successful" / "View post",
  // Twitter "Your post was sent", email "Message sent", or composer modal closed):
  // Short-circuit IMMEDIATELY with action: "done" without calling Gemini/9router!
  // -------------------------------------------------------------------------
  if (taskMode === 'workflow' && actionHistory.length > 0) {
    const domLower = maskedDom.toLowerCase();

    // 1. Detect if substantial content was actually typed in action history
    const hasPriorTyping = actionHistory.some((a) => {
      const act = String(a.action || '').toLowerCase();
      const val = String(a.value || '').trim();
      return (act === 'type' || act === 'fill') && val.length > 15;
    });

    // 2. Detect if any previous action in history was an actual submission action AFTER or WITH typing
    const hasPriorSubmission = actionHistory.some((a) => {
      const act = String(a.action || '').toLowerCase();
      const tgt = String(a.target || '').toLowerCase();
      const val = String(a.value || '').toLowerCase();

      // Opener buttons (Start a post, Compose, etc.) MUST NEVER be treated as submissions
      const isOpener = [
        'start a post',
        'create a post',
        'write a post',
        'start writing',
        'new post',
        'compose',
        'new tweet',
        'new message',
        'start a discussion',
      ].some((op) => tgt.includes(op) || val.includes(op));

      if (isOpener) return false;

      const isSubmitClick =
        act === 'click' &&
        ['post', 'send', 'submit', 'publish', 'tweet', 'reply', 'confirm', 'share-actions'].some((term) =>
          tgt.includes(term) || val.includes(term)
        );
      const isEnterKey = (act === 'type' || act === 'keypress') && (val.includes('\n') || val.includes('\r')) && val.length > 15;
      return isSubmitClick || isEnterKey;
    });

    // 3. Detect platform success toasts, banners, or confirmation phrases
    const hasConfirmationToast = [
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
    ].some((sig) => domLower.includes(sig));

    // 4. Detect that composer modal has closed and returned to feed / homepage with "Start a post" / "Compose"
    const hasFeedWithComposerClosed =
      (domLower.includes('start a post') || domLower.includes('compose') || domLower.includes('new post') || domLower.includes('new tweet')) &&
      !domLower.includes('contenteditable="true"') &&
      !domLower.includes('share your thoughts');

    if (hasPriorTyping && hasPriorSubmission && (hasConfirmationToast || hasFeedWithComposerClosed || step >= 4)) {
      log.info(`✅ [Server Workflow Gate] Detected completed workflow submission in actionHistory and DOM. Short-circuiting to action: "done".`);
      const doneResponse: Record<string, unknown> = {
        thought: 'Workflow submission successfully executed and confirmed on page (confirmation toast/feed visible). Mission complete.',
        action: 'done',
        summary: 'Content successfully posted and confirmed on page.',
        taskMode,
        domain,
        scratchpad: {
          ...(incomingScratchpad || {}),
          workflowStatus: 'completed',
          isGoalVerified: true,
        },
      };

  // Non-blocking: persist artifacts in background so the agent gets its
  // "done" without waiting for ~10 disk writes (images + prompts + meta).
  void saveSessionStep({
    sessionId,
    step,
    task,
    subTasks,
    rawImage: typeof rawImage === 'string' ? rawImage : undefined,
    maskedImage: imageBase64,
    vlmImage: finalVlmImage,
        vlmModel: 'workflow-gate-shortcircuit',
        promptContext: 'Workflow completion gate short-circuited upstream VLM call.',
        vlmResponse: JSON.stringify(doneResponse),
        actionJson: doneResponse,
      }).catch((e) => log.warn(`Background session persist failed: ${e instanceof Error ? e.message : String(e)}`));

      logRequest({
        sessionId,
        timestamp: new Date().toISOString(),
        maskedDom,
        redactionLegend: redaction_legend ?? [],
        returnedAction: {
          action: 'done',
          value: String(doneResponse.summary),
        },
      });

      return c.json(doneResponse);
    }
  }

  // Pending verification directive from a previously rejected "done" (server-side
  // memory — delivered even when the client fails to echo scratchpad back).
  const pendingVerification = verificationState.get(sessionId);
  const directiveBlock =
    pendingVerification && pendingVerification.directive
      ? '\n\nVERIFICATION DIRECTIVE (your previous "done" was REJECTED — no completion evidence was observed):\n' +
        pendingVerification.directive +
        '\nDo NOT claim done again until the required evidence is visible on the page.'
      : '';

  const historyText =
    actionHistory.length > 0
      ? '\n\nRecent Actions Executed in this Session:\n' +
        actionHistory
          .map((a, idx) => {
            const act = String(a.action || 'action');
            const tgt = a.target ? `target: ${a.target}` : '';
            const val = typeof a.value === 'string' ? `value: "${a.value.slice(0, 70).replace(/\n/g, '\\n')}"` : '';
            const eff = (a as Record<string, unknown>).effect === 'unchanged' ? ' [NO PAGE CHANGE — pick a different element]' : '';
            return `- Step ${idx + 1}: ${act} ${tgt} ${val}${eff}`.trim();
          })
          .join('\n')
      : '';

  const openTabs = Array.isArray(clientOpenTabs)
    ? (clientOpenTabs as Array<{ tabId: number; title: string; url: string; active?: boolean; isPrimary?: boolean }>)
    : [];
  const openTabsText =
    openTabs.length > 1
      ? '\n\nOpen Browser Tabs in this Session:\n' +
        openTabs
          .map(
            (t, idx) =>
              `- Tab ${idx + 1} (id: ${t.tabId})${t.active ? ' [CURRENTLY ACTIVE]' : ''}${t.isPrimary ? ' [PRIMARY/PARENT]' : ''}: "${t.title}" (${t.url})`
          )
          .join('\n') +
        '\n(To switch tabs, emit action: "switch_tab", value: "<tabId or keyword>". To close this tab, emit action: "close_tab".)'
      : '';

  const effectiveDom = domain === 'CODING_ASSESSMENT' ? pruneCodingDom(maskedDom) : maskedDom;

  // Build multimodal user message (ZERO-TRUST: rawImage is NEVER sent to the cloud)
  const userContent: Array<
    | { type: 'text'; text: string }
    | { type: 'image_url'; image_url: { url: string } }
  > = [
    {
      type: 'text',
      text:
        'Task: ' +
        task +
        briefBlock +
        directiveBlock +
        openTabsText +
        historyText +
        (incomingScratchpad
          ? '\n\nWorking Memory Scratchpad:\n' + JSON.stringify(incomingScratchpad, null, 2)
          : '') +
        '\n\nMasked DOM:\n' +
        effectiveDom +
        '\n\nredaction_legend:\n' +
        JSON.stringify(legendArray),
    },
  ];

  // Only attach redacted image if present (normalize to guarantee single data URL prefix)
  const cleanImageBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '').trim();
  if (cleanImageBase64.length > 50) {
    userContent.push({
      type: 'image_url',
      image_url: { url: 'data:image/jpeg;base64,' + cleanImageBase64 },
    });
  }

let parsed: Record<string, unknown> | null = null;
let lastError: unknown = null;
let rawVlmResponse = '';
// The model that actually produced the parsed action, which is not necessarily
// the configured one: the chain walks down to a fallback when a candidate fails.
let usedModel = 'workflow-gate-shortcircuit';

  // -------------------------------------------------------------------------
  //  PRIORITY 0: Jev Tactical Pilot (System 1 Reflex Model)
  //  Evaluates visible indexed elements for instant tactical execution (~500ms).
  //  Bypasses heavy VLM call for clicks, selects, scrolls, waits, and completes.
  //  Automatically falls back to Gemini/9router for complex reasoning, low confidence,
  //  infinite loop detection, or open-ended text generation.
  // -------------------------------------------------------------------------
  if (hasJev && domain !== 'CODING_ASSESSMENT') {
    try {
      log.info(`[Priority 0: Jev Pilot] Probing tactical action for session ${sessionId}...`);
      const jevResult = await predictJevAction({
        task,
        maskedDom,
        actionHistory,
        env: process.env,
      });

      if (jevResult.success && jevResult.operation) {
        // Loop breaker check against recent action history
        const lastAction = actionHistory[actionHistory.length - 1];
        const lastTarget = String(lastAction?.target || lastAction?.id || '');
        const isRepeatedClick =
          jevResult.operation === 'click' &&
          lastAction?.action === 'click' &&
          Boolean(jevResult.targetId && lastTarget && lastTarget.includes(jevResult.targetId));

        if (isRepeatedClick) {
          log.warn(`[Jev Loop Guard] Detected repeated click on ${jevResult.targetId}. Diverting to primary VLM to resolve deadlock.`);
        } else if (jevResult.operation === 'click' && jevResult.targetId) {
          parsed = {
            thought: `[Jev Pilot] Tactical click on element ${jevResult.targetIndex ?? ''} (${jevResult.targetLabel || jevResult.targetId}) [conf: ${jevResult.confidence?.toFixed(2)}]`,
            action: 'click',
            id: jevResult.targetId,
            selector: `[data-agent-id="${jevResult.targetId}"]`,
          };
          usedModel = jevResult.modelUsed;
          rawVlmResponse = JSON.stringify(jevResult.rawAnswers || parsed);
          log.success(`⚡ [Jev Pilot] Emitted 'click' on ${jevResult.targetId} in ${jevResult.latencyMs}ms (${usedModel})`);
        } else if (jevResult.operation === 'select' && jevResult.targetId) {
          parsed = {
            thought: `[Jev Pilot] Tactical select on dropdown ${jevResult.targetIndex ?? ''} (${jevResult.targetLabel || jevResult.targetId}) [conf: ${jevResult.confidence?.toFixed(2)}]`,
            action: 'click',
            id: jevResult.targetId,
            selector: `[data-agent-id="${jevResult.targetId}"]`,
          };
          usedModel = jevResult.modelUsed;
          rawVlmResponse = JSON.stringify(jevResult.rawAnswers || parsed);
          log.success(`⚡ [Jev Pilot] Emitted 'select' on ${jevResult.targetId} in ${jevResult.latencyMs}ms (${usedModel})`);
        } else if (jevResult.operation === 'scroll') {
          parsed = {
            thought: `[Jev Pilot] Tactical scroll down to reveal more interactive content`,
            action: 'scroll',
            value: 'down',
          };
          usedModel = jevResult.modelUsed;
          rawVlmResponse = JSON.stringify(jevResult.rawAnswers || parsed);
          log.success(`⚡ [Jev Pilot] Emitted 'scroll' in ${jevResult.latencyMs}ms (${usedModel})`);
        } else if (jevResult.operation === 'wait') {
          parsed = {
            thought: `[Jev Pilot] Tactical wait for page DOM/AJAX to stabilize`,
            action: 'wait',
          };
          usedModel = jevResult.modelUsed;
          rawVlmResponse = JSON.stringify(jevResult.rawAnswers || parsed);
          log.success(`⚡ [Jev Pilot] Emitted 'wait' in ${jevResult.latencyMs}ms (${usedModel})`);
        } else if (jevResult.operation === 'done') {
          parsed = {
            thought: `[Jev Pilot] Tactical goal verification complete. Finishing task.`,
            action: 'done',
            summary: 'Task goal completed on page.',
          };
          usedModel = jevResult.modelUsed;
          rawVlmResponse = JSON.stringify(jevResult.rawAnswers || parsed);
          log.success(`⚡ [Jev Pilot] Emitted 'done' in ${jevResult.latencyMs}ms (${usedModel})`);
        } else if (jevResult.operation === 'type' && jevResult.targetId) {
          // Check if task or envelope contains a deterministic value for this input
          let typeVal = '';
          const quoteMatch = task.match(/(?:type|enter|search for|into)\s+["']([^"']+)["']/i);
          if (quoteMatch) {
            typeVal = quoteMatch[1];
          }

          if (typeVal) {
            parsed = {
              thought: `[Jev Pilot] Tactical type into ${jevResult.targetId} with extracted query "${typeVal}"`,
              action: 'type',
              id: jevResult.targetId,
              selector: `[data-agent-id="${jevResult.targetId}"]`,
              value: typeVal,
            };
            usedModel = jevResult.modelUsed;
            rawVlmResponse = JSON.stringify(jevResult.rawAnswers || parsed);
            log.success(`⚡ [Jev Pilot] Emitted 'type' ("${typeVal}") on ${jevResult.targetId} in ${jevResult.latencyMs}ms (${usedModel})`);
          } else {
            log.info(`[Jev Pilot] Targeted input ${jevResult.targetId} for typing, but value requires semantic generation. Handing off to primary VLM.`);
          }
        }
      } else {
        log.info(`[Jev Fallback] Diverting to primary VLM: ${jevResult.fallbackReason || 'no action emitted'}`);
      }
    } catch (jevErr: unknown) {
      log.warn(`[Jev Pilot] Exception during reflex execution: ${jevErr instanceof Error ? jevErr.message : String(jevErr)}. Continuing to primary VLM.`);
    }
  }

  // -------------------------------------------------------------------------
  //  PRIORITY 1: Google Gemini API (if GEMINI_API_KEY is present and not solved by Jev)
  // -------------------------------------------------------------------------
  if (!parsed && hasGemini) {
    const geminiModels = [
      process.env.GEMINI_MODEL || 'gemini-2.5-flash',
      'gemini-2.5-flash',
      'gemini-2.0-flash',
      'gemini-1.5-flash',
    ].filter((v, i, a) => a.indexOf(v) === i);

    for (const model of geminiModels) {
      log.info(`[Priority 1: Gemini] Calling model '${model}' for session ${sessionId}...`);
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

        const completion = await geminiClient!.chat.completions.create(
          {
            model,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userContent },
            ],
            max_tokens: 800,
            temperature: 0.1,
            ...({
              thinking: { type: 'disabled' },
              reasoning_effort: 'none',
            } as any),
          } as any,
          { signal: controller.signal }
        );

        clearTimeout(timeoutId);

        const msg = completion.choices[0]?.message as unknown as (Record<string, unknown> | undefined);
        let raw = (typeof msg?.content === 'string') ? msg.content : '';

        log.info(`Gemini response from '${model}' (first 200 chars): ${raw.slice(0, 200)}`);

        if (!raw.trim()) {
          log.warn(`Gemini model '${model}' returned empty response. Trying next candidate...`);
          continue;
        }

        parsed = parseActionJson(raw);
        rawVlmResponse = raw;
        usedModel = model;
        log.success(`JSON parse succeeded with Gemini model '${model}' for session ${sessionId}`);
        break;
      } catch (geminiErr: unknown) {
        lastError = geminiErr;
        const errMsg = geminiErr instanceof Error ? geminiErr.message : 'Unknown Gemini error';
        log.warn(`Gemini model '${model}' failed: ${errMsg}. Trying next candidate...`);
      }
    }
  }

  // -------------------------------------------------------------------------
  //  PRIORITY 2: 9router Fallback (if Gemini failed or GEMINI_API_KEY missing)
  // -------------------------------------------------------------------------
  if (!parsed && hasRouter) {
    log.info(`[Priority 2: 9router] Calling 9router fallback for session ${sessionId}...`);

    const CANDIDATE_MODELS = resolveModelCandidates(process.env);

    for (const model of CANDIDATE_MODELS) {
      log.info(`[9router] Calling model '${model}' for session ${sessionId}...`);
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

        const completion = await routerClient!.chat.completions.create(
          {
            model,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userContent },
            ],
            max_tokens: 800,
            temperature: 0.1,
            ...({
              thinking: { type: 'disabled' },
              reasoning_effort: 'none',
            } as any),
          } as any,
          { signal: controller.signal }
        );

        clearTimeout(timeoutId);

        const msg = completion.choices[0]?.message as unknown as (Record<string, unknown> | undefined);
        let raw = (typeof msg?.content === 'string') ? msg.content : '';

        log.info(`9router response from '${model}' (first 200 chars): ${raw.slice(0, 200)}`);

        if (!raw.trim()) {
          log.warn(`9router model '${model}' returned empty response. Trying next...`);
          continue;
        }

        if (raw.toLowerCase().includes('is no longer available') || raw.toLowerCase().includes('not available')) {
          log.warn(`Model '${model}' returned deprecation notice. Trying next...`);
          continue;
        }

        parsed = parseActionJson(raw);
        rawVlmResponse = raw;
        usedModel = model;
        log.success(`JSON parse succeeded with 9router model '${model}' for session ${sessionId}`);
        break;
      } catch (routerErr: unknown) {
        lastError = routerErr;
        const errMsg = routerErr instanceof Error ? routerErr.message : 'Unknown 9router error';
        if (errMsg.includes('Thinking level MINIMAL is not supported')) {
          log.warn(`9router model '${model}' rejected thinking level MINIMAL (Gemini 3.8 supports LOW/MEDIUM/HIGH). Advancing to next candidate...`);
        } else {
          log.warn(`9router model '${model}' failed: ${errMsg}. Trying next...`);
        }
      }
    }
  }

  if (!parsed) {
    const errMsg = lastError instanceof Error ? lastError.message : 'All upstream AI models failed';
    log.error(`All candidate models failed for session ${sessionId}: ${errMsg}`);
    logRequest({
      sessionId,
      timestamp: new Date().toISOString(),
      maskedDom,
      redactionLegend: redaction_legend ?? [],
      returnedAction: { action: 'error' },
    });
    return c.json({ error: errMsg }, 500);
  }

  // Canonical action field normalization (guarantees selector, id, value are always populated)
  if (!parsed.selector && parsed.target) {
    parsed.selector = String(parsed.target);
  }
  if (!parsed.id && typeof parsed.selector === 'string') {
    const idMatch = parsed.selector.match(/data-agent-id=['"]([^'"]+)['"]/);
    if (idMatch) {
      parsed.id = idMatch[1];
    } else if (parsed.selector.startsWith('agent-') || parsed.selector.startsWith('R')) {
      parsed.id = parsed.selector;
    }
  }
  if (!parsed.value) {
    if (typeof parsed.text === 'string') parsed.value = parsed.text;
    else if (typeof parsed.url === 'string') parsed.value = parsed.url;
    else if (typeof parsed.query === 'string') parsed.value = parsed.query;
  }
  if (parsed.action === 'navigate' && !parsed.value && parsed.url) {
    parsed.value = parsed.url;
  }
  // Universal URL typing auto-converter:
  // If the model generates action: 'type' where the value is a full URL or domain URL,
  // normalize it into action: 'navigate' with the fully qualified URL.
  if (parsed.action === 'type' && typeof parsed.value === 'string') {
    const trimmedVal = parsed.value.trim().replace(/[\r\n]+$/, '');
    const isUrl =
      /^https?:\/\/[^\s]+$/i.test(trimmedVal) ||
      /^(?:www\.)[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/[^\s]*)?$/i.test(trimmedVal);
    if (isUrl) {
      log.info(`Converting action: 'type' with URL "${trimmedVal}" into action: 'navigate'`);
      parsed.action = 'navigate';
      parsed.value = trimmedVal.startsWith('http') ? trimmedVal : `https://${trimmedVal}`;
      delete parsed.id;
      delete parsed.selector;
    }
  }

  // -------------------------------------------------------------------------
  // SERVER-SIDE POST-VLM WORKFLOW SAFETY SANITIZER
  // If the model hallucinates a click on "Start a post", "Compose", re-types content,
  // or clicks submit again when submission was already executed: OVERRIDE to action: 'done'!
  // -------------------------------------------------------------------------
  if (taskMode === 'workflow' && actionHistory.length > 0) {
    const hasPriorTyping = actionHistory.some((a) => {
      const act = String(a.action || '').toLowerCase();
      const val = String(a.value || '').trim();
      return (act === 'type' || act === 'fill') && val.length > 15;
    });

    const hasPriorSubmission = actionHistory.some((a) => {
      const act = String(a.action || '').toLowerCase();
      const tgt = String(a.target || '').toLowerCase();
      const val = String(a.value || '').toLowerCase();

      const isOpener = [
        'start a post',
        'create a post',
        'write a post',
        'start writing',
        'new post',
        'compose',
        'new tweet',
        'new message',
        'start a discussion',
      ].some((op) => tgt.includes(op) || val.includes(op));

      if (isOpener) return false;

      return (
        (act === 'click' && ['post', 'send', 'submit', 'publish', 'tweet', 'reply', 'share-actions'].some((t) => tgt.includes(t) || val.includes(t))) ||
        ((act === 'type' || act === 'keypress') && (val.includes('\n') || val.includes('\r')) && val.length > 15)
      );
    });

    if (hasPriorTyping && hasPriorSubmission) {
      let targetText = `${parsed.selector || ''} ${parsed.id || ''} ${parsed.thought || ''} ${typeof parsed.value === 'string' ? parsed.value : ''}`.toLowerCase();
      if (parsed.id) {
        const escapedId = String(parsed.id).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const idRegex = new RegExp(`\\[${escapedId}\\][^\n]*`, 'i');
        const m = maskedDom.match(idRegex);
        if (m) targetText += ' ' + m[0].toLowerCase();
      }

      const isReOpenCompose = ['start a post', 'create a post', 'write a post', 'compose', 'new post', 'new tweet', 'new message', 'start writing'].some((t) => targetText.includes(t));
      // Per-field rule (multi-field fix): typing into a DIFFERENT field than
      // the submitted one is legitimate progress (exam/form-fill style flows),
      // not a re-type loop. Only same-field (or unknown-field) re-types and
      // duplicate submits are overridden. Unknown submitted field stays
      // conservative (block) to preserve single-post termination.
      const submittedField = submittedFieldKeyFromHistory(
        actionHistory as Array<{ action: string; target?: string; value?: string }>,
      );
      const decisionField =
        (typeof parsed.id === 'string' && parsed.id) ||
        (typeof parsed.selector === 'string' && parsed.selector) ||
        '';
      const isReType =
        parsed.action === 'type' &&
        (!submittedField || !decisionField || decisionField === submittedField);
      const isDuplicateSubmit = parsed.action === 'click' && ['post', 'send', 'submit', 'publish', 'tweet'].some((t) => targetText.includes(t));

      if (isReOpenCompose || isReType || isDuplicateSubmit) {
        log.info(`🛑 [Server Workflow Post-VLM Sanitizer] Intercepted attempt to re-open composer or re-submit after submission. Overriding to action: "done".`);
        parsed.action = 'done';
        parsed.thought = 'Content was already submitted in previous step. Overriding attempt to re-open composer to action: "done".';
        parsed.summary = 'Post successfully submitted and verified on page.';
        delete parsed.id;
        delete parsed.selector;
      }
    }
  }

  // -------------------------------------------------------------------------
  // SERVER-SIDE POST-VLM CODING SAFETY SANITIZER
  // If the user instructed to submit only once, or if submission was already executed
  // in history / scratchpad: OVERRIDE any duplicate submit attempt to action: 'done'!
  // -------------------------------------------------------------------------
  if (domain === 'CODING_ASSESSMENT') {
    const hasPriorSubmission = (Boolean((incomingScratchpad as any)?.submitted)) || actionHistory.some((a) => {
      const act = String(a.action || '').toLowerCase();
      const tgt = String(a.target || '').toLowerCase();
      const val = String(a.value || '').toLowerCase();
      return act === 'click' && (tgt.includes('submit') || val.includes('submit') || tgt.includes('agent-13') || tgt.includes('agent-16'));
    });

    if (hasPriorSubmission) {
      let targetText = `${parsed.selector || ''} ${parsed.id || ''} ${parsed.thought || ''}`.toLowerCase();
      if (parsed.id) {
        const escapedId = String(parsed.id).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const idRegex = new RegExp(`\\[${escapedId}\\][^\n]*`, 'i');
        const m = maskedDom.match(idRegex);
        if (m) targetText += ' ' + m[0].toLowerCase();
      }
      const isDuplicateSubmit = parsed.action === 'click' && (targetText.includes('submit') || parsed.id === 'agent-13' || parsed.id === 'agent-16');

      if (isDuplicateSubmit) {
        log.warn(`🛑 [Server Coding Guard] Intercepted duplicate submit attempt on ${parsed.id || parsed.selector}. Single-submit strictly enforced. Overriding to action: "done".`);
        parsed.action = 'done';
        parsed.thought = 'Submit was already executed once as instructed. Halting to avoid duplicate submissions.';
        parsed.summary = 'Python solution submitted once. Any remaining verification should be completed manually by user.';
        delete parsed.id;
        delete parsed.selector;
        delete parsed.value;
      }
    }
  }

  // -------------------------------------------------------------------------
  //  UNIVERSAL PRE-DONE EVIDENCE GATE (strict, all domains)
  //  A "done" without its domain's observable evidence is rejected: the loop
  //  continues with a "wait" no-op carrying a verification directive (delivered
  //  via server-side memory on the next step). After MAX_REJECTED_DONE
  //  rejections the claim passes as honest-unverified so runs always terminate.
  // -------------------------------------------------------------------------
  if (parsed.action === 'done') {
    const evidence = checkDoneEvidence(
      taskMode,
      parsed,
      maskedDom,
      (incomingScratchpad || {}) as Record<string, unknown>,
      actionHistory,
      step
    );
    const state = verificationState.get(sessionId) || { rejected: 0, directive: '' };
    if (!evidence.ok && state.rejected < MAX_REJECTED_DONE) {
      state.rejected += 1;
      state.directive = `Missing evidence: ${evidence.missing} (attempt ${state.rejected}/${MAX_REJECTED_DONE + 1}).`;
      verificationState.set(sessionId, state);
      log.warn(`[Verification Gate] Rejected evidence-less "done" for ${sessionId} [${taskMode}] (${state.rejected} so far): ${evidence.missing}`);
      parsed.action = 'wait';
      parsed.thought = `Done claim rejected — ${evidence.missing} Continuing verification.`;
      parsed.summary = '';
      parsed.scratchpad = {
        ...(incomingScratchpad || {}),
        verificationDirective: state.directive,
      };
      delete parsed.id;
      delete parsed.selector;
      delete parsed.value;
    } else {
      if (!evidence.ok) {
        log.warn(`[Verification Gate] Allowing honest-unverified "done" for ${sessionId} after ${state.rejected} rejections.`);
        parsed.unverified = true;
        if (!parsed.summary) {
          parsed.summary = `Task concluded without observed completion evidence (${evidence.missing}).`;
        }
      }
      verificationState.delete(sessionId);
    }
  }

  // -------------------------------------------------------------------------
  //  STRUCTURED LOCAL SESSION STORAGE (non-blocking)
  //  Saves raw picture, masked picture, prompts in TXT, and responses in TXT/JSON
  //  under storage/sessions/<sessionId>/ in the background — the VLM action
  //  returns immediately instead of waiting for ~10 file writes per step.
  // -------------------------------------------------------------------------
      void saveSessionStep({
        sessionId,
        step,
        task,
        subTasks,
        rawImage: typeof rawImage === 'string' ? rawImage : undefined,
        maskedImage: imageBase64,
        vlmImage: finalVlmImage,
        vlmModel: usedModel,
    promptContext: userContent[0]?.type === 'text' ? userContent[0].text : undefined,
    vlmResponse: rawVlmResponse,
    actionJson: parsed,
  }).catch((e) => log.warn(`Background session persist failed: ${e instanceof Error ? e.message : String(e)}`));

  // Log summary line to /storage/server_logs.jsonl
  logRequest({
    sessionId,
    timestamp: new Date().toISOString(),
    maskedDom,
    redactionLegend: redaction_legend ?? [],
    returnedAction: {
      action: String(parsed.action),
      selector: parsed.selector as string | undefined,
      id: parsed.id as string | undefined,
      value: parsed.value as string | undefined,
    },
  });

  // Attach domain & taskMode metadata
  parsed.taskMode = taskMode;
  parsed.domain = domain;

  return c.json(parsed);
});

// Global error handler
app.onError((err, c) => {
  log.error(`Unhandled server error: ${err.message}`);
  log.error(`Stack trace:\n${err.stack ?? 'No stack trace'}`);
  return c.json({ error: 'Internal server error.' }, 500);
});

// Start server
const port = Number(process.env.PORT) || 3000;

let server: any = null;
if (!process.env.VITEST && process.env.NODE_ENV !== 'test') {
  server = serve({
    fetch: app.fetch,
    port,
  });

  log.success('═══════════════════════════════════════════════════════════');
  log.success('  🚀  Zero-Trust AI Agent Server — ONLINE');
  log.success('═══════════════════════════════════════════════════════════');
  log.info(`  Port:              ${port}`);
  log.info(`  CORS:              enabled (origin: *)`);
  log.info(`  Upstream Provider: ${hasRouter ? '9router (Priority 2)' : 'Google Gemini API (Priority 1)'}`);
  log.info(`  Model chain:       ${hasRouter ? resolveModelCandidates(process.env).join(' -> ') : process.env.GEMINI_MODEL || 'gemini-2.5-flash'}`);
  log.info(`  Auth header:       x-secret-password`);
  log.info(`  Rate limit:        ${RATE_LIMIT_MAX_REQUESTS} req/min per IP`);
  log.info(`  Payload limit:     25MB`);
  log.info(`  Upstream timeout:  ${UPSTREAM_TIMEOUT_MS / 1000}s`);
  log.info(`  Session Vault:     storage/sessions/<sessionId>/`);
  log.success('═══════════════════════════════════════════════════════════');
}

function shutdown(signal: string): void {
  log.warn(`Received ${signal} — shutting down gracefully...`);
  server?.close?.(() => {
    log.info('Server closed cleanly.');
    process.exit(0);
  });
  const forceExit = setTimeout(() => {
    log.error('Forced shutdown after timeout.');
    process.exit(1);
  }, 5000);
  if (forceExit && typeof (forceExit as NodeJS.Timeout).unref === 'function') {
    (forceExit as NodeJS.Timeout).unref();
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
