/**
 * agentGuards.ts — Universal, mode-agnostic guard primitives for the agentic loop.
 *
 * Pure functions only (no browser APIs) so they are unit-testable in Node.
 * Used by the background service worker (loop guards, retry, DOM fingerprint)
 * and the content script (exam-safe field detection, trailing-Enter handling).
 */

export interface GuardAction {
  action: string;
  target?: string;
  value?: string;
  id?: string;
  selector?: string;
  thought?: string;
}

export interface GuardStats {
  totalMilestonesCount: number;
  completedMilestonesCount: number;
  activeMilestone?: string;
}

export interface BlockVerdict {
  block: boolean;
  reason: string;
}

// ---------------------------------------------------------------------------
// Action signatures (stable across agent-id churn)
// ---------------------------------------------------------------------------

/** Normalize a volatile `agent-14` id to its human-readable label when known. */
export function normalizeTarget(target: string, labelMap?: Record<string, string>): string {
  const t = (target || '').trim().toLowerCase();
  if (labelMap) {
    const direct = labelMap[target] ?? labelMap[t];
    if (direct && direct.trim()) return direct.trim().toLowerCase().replace(/\s+/g, ' ');
  }
  return t;
}

/**
 * Stable signature for loop detection. Long typed payloads collapse to a
 * length bucket so essay text never pollutes (or leaks into) the signature.
 */
export function actionSignature(
  a: { action: string; target?: string; value?: string },
  labelMap?: Record<string, string>,
): string {
  const act = (a.action || '').toLowerCase();
  const tgt = normalizeTarget(a.target || '', labelMap);
  const val = typeof a.value === 'string' ? a.value : '';
  const valPart = val.length <= 30 ? val.toLowerCase() : `len${val.length}`;
  return `${act}:${tgt}:${valPart}`;
}

/** True when `current` already appears 3+ times in the trailing 6-action window. */
export function detectTripleStutter(history: string[], current: string): boolean {
  const window = history.slice(-6);
  return window.filter((s) => s === current).length >= 3;
}

/** True for a 2-period A<->B oscillation ending in `current`. */
export function detectOscillation(history: string[], current: string): boolean {
  if (history.length < 3) return false;
  const h1 = history[history.length - 1];
  const h2 = history[history.length - 2];
  const h3 = history[history.length - 3];
  return current === h2 && h1 === h3;
}

// ---------------------------------------------------------------------------
// DOM fingerprinting (replaces length+'_'+count hashing)
// ---------------------------------------------------------------------------

/** FNV-1a 32-bit hash, hex-encoded. */
export function fnv1aHash(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

/**
 * Normalize volatile tokens (agent ids, timestamps, small counters) then hash.
 * Small standalone integers are counters, not content; formatted numbers
 * (prices, decimals, comma groups) are preserved so real changes still hash
 * differently.
 */
export function fingerprintDom(maskedText: string): string {
  const norm = (maskedText || '')
    .replace(/agent-\d+/gi, 'agent-N')
    .replace(/\b\d{1,2}:\d{2}(?::\d{2})?\b/g, 'T')
    .replace(/\b\d{1,3}\b/g, 'N');
  return fnv1aHash(norm);
}

// ---------------------------------------------------------------------------
// Retry / backoff + stable element keys
// ---------------------------------------------------------------------------

/** 1s / 2s / 4s exponential backoff capped at 4s. Attempt is 1-based. */
export function retryDelayMs(attempt: number): number {
  const exp = Math.max(0, (attempt | 0) - 1);
  return Math.min(1000 * 2 ** exp, 4000);
}

/** Content-derived stable key for an element (survives id reassignment). */
export function stableElementKey(tag: string, text: string, meta: string): string {
  return fnv1aHash(`${tag}|${text}|${meta}`);
}

// ---------------------------------------------------------------------------
// Exam answer-field detection (context gate for numeric masking)
// ---------------------------------------------------------------------------

const EXAM_HINT_RE = /exam|quiz|question|answer|response|essay|assignment|solution|solution_|\bq\d+\b|answer_/i;
const SEARCH_REJECT_TOKENS = new Set(['q', 'query', 'search', 'keyword', 'keywords', 'filter', 'lookup']);

export function isExamAnswerField(attrs: {
  name?: string;
  id?: string;
  ariaLabel?: string;
  placeholder?: string;
  type?: string;
}): boolean {
  if ((attrs.type || '').toLowerCase() === 'search') return false;
  const hay = `${attrs.name || ''} ${attrs.id || ''} ${attrs.ariaLabel || ''} ${attrs.placeholder || ''}`;
  const lower = hay.toLowerCase();
  if (/search/.test(lower)) return false;
  const tokens = lower.split(/[^a-z0-9]+/).filter(Boolean);
  if (tokens.some((t) => SEARCH_REJECT_TOKENS.has(t))) return false;
  return EXAM_HINT_RE.test(hay);
}

// ---------------------------------------------------------------------------
// Typing helpers
// ---------------------------------------------------------------------------

export function stripTrailingEnter(value: string): { text: string; hadEnter: boolean } {
  const hadEnter = /[\r\n]+$/.test(value);
  return { text: hadEnter ? value.replace(/[\r\n]+$/, '') : value, hadEnter };
}

// ---------------------------------------------------------------------------
// Per-field post-submission rule (multi-field fix)
// ---------------------------------------------------------------------------

const OPENER_PHRASES = [
  'start a post',
  'create a post',
  'write a post',
  'start writing',
  'new post',
  'compose',
  'new tweet',
  'new message',
  'start a discussion',
];

const SUBMIT_VERBS = ['post', 'send', 'submit', 'publish', 'tweet', 'share-actions'];

function hasPendingMilestone(stats: GuardStats): boolean {
  return (
    stats.totalMilestonesCount > 1 &&
    stats.completedMilestonesCount < stats.totalMilestonesCount &&
    !!stats.activeMilestone &&
    !/post|send|submit|compose|verify/i.test(stats.activeMilestone)
  );
}

export function shouldBlockTypeAfterSubmission(opts: {
  mode: string;
  submittedFieldKey: string | null;
  decision: GuardAction;
  step: number;
  subStep: number;
  stats: GuardStats;
  targetDesc: string;
}): BlockVerdict {
  const { mode, submittedFieldKey, decision, step, subStep, stats, targetDesc } = opts;
  const desc = (targetDesc || '').toLowerCase();
  const act = (decision.action || '').toLowerCase();

  if (hasPendingMilestone(stats)) {
    return { block: false, reason: 'pending-milestone' };
  }
  if (mode !== 'workflow') {
    return { block: false, reason: `mode-${mode}-owns-its-gate` };
  }

  const isReOpen = OPENER_PHRASES.some((t) => desc.includes(t));
  if (isReOpen) return { block: true, reason: 'reopen-composer' };

  const isDupSubmit = act === 'click' && SUBMIT_VERBS.some((t) => desc.includes(t));
  if (isDupSubmit) return { block: true, reason: 'duplicate-submit' };

  if (act === 'type' || act === 'fill') {
    if (!submittedFieldKey) return { block: true, reason: 'unknown-submitted-field' };
    const key = decision.target || '';
    if (key && key === submittedFieldKey) {
      return { block: true, reason: 'same-field-retype' };
    }
    if (key && key !== submittedFieldKey) {
      return { block: false, reason: 'different-field' };
    }
    return { block: true, reason: 'unknown-target-field' };
  }

  if (step > subStep) return { block: true, reason: 'post-submission-step' };
  return { block: false, reason: 'no-rule' };
}

// ---------------------------------------------------------------------------
// Submission history analysis
// ---------------------------------------------------------------------------

const SUBMIT_TARGET_RE = /post|send|submit|publish|tweet|reply|share-actions/i;

function isOpenerTarget(text: string): boolean {
  const lower = (text || '').toLowerCase();
  return OPENER_PHRASES.some((p) => lower.includes(p));
}

/**
 * Field key typed into immediately before the most recent submit click.
 * Returns null when nothing substantial was typed (conservative: callers
 * fall back to blocking all re-types, the pre-fix behaviour).
 */
export function submittedFieldKeyFromHistory(
  history: Array<{ action: string; target?: string; value?: string }>,
): string | null {
  for (let i = history.length - 1; i >= 0; i--) {
    const h = history[i];
    const act = (h.action || '').toLowerCase();
    const tgt = h.target || '';
    const val = h.value || '';
    if (act === 'click' && SUBMIT_TARGET_RE.test(`${tgt} ${val}`) && !isOpenerTarget(`${tgt} ${val}`)) {
      for (let j = i - 1; j >= 0; j--) {
        const prev = history[j];
        const pAct = (prev.action || '').toLowerCase();
        const pVal = (prev.value || '').trim();
        if ((pAct === 'type' || pAct === 'fill') && pVal.length > 15) {
          return prev.target || null;
        }
      }
      return null;
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Strict Single-Action & Constraint Guards
// ---------------------------------------------------------------------------

const GENERAL_SUBMIT_RE =
  /\b(submit|submit solution|submit code|send|post|publish|turn in|finish exam|finish test|complete test|finish submission)\b/i;

/** Returns true if the target description points to a submission button. */
export function isSubmitButtonTarget(text: string): boolean {
  const lower = (text || '').toLowerCase();
  if (isOpenerTarget(lower)) return false;
  return GENERAL_SUBMIT_RE.test(lower);
}

/** Check if history contains at least one submit action. */
export function hasExecutedSubmitAction(
  history: Array<{ action: string; target?: string; value?: string }>,
): boolean {
  return history.some((h) => {
    const act = (h.action || '').toLowerCase();
    const desc = `${h.target || ''} ${h.value || ''}`.toLowerCase();
    return act === 'click' && isSubmitButtonTarget(desc);
  });
}

/** Detects if the user explicitly instructed to execute an action / submit only once. */
export function isSingleSubmitRequested(userGoal: string): boolean {
  if (!userGoal) return false;
  const lower = userGoal.toLowerCase();
  return (
    /\b(submit only once|click submit only once|submit once|click only once|only once|only 1 time|just once)\b/i.test(
      lower,
    )
  );
}

/** Detects if the user explicitly restricted the coding language (e.g. "only in python"). */
export function detectLanguageConstraint(userGoal: string): string | null {
  if (!userGoal) return null;
  const match = userGoal.match(
    /\b(?:only\s+in|in\s+only|solve\s+in|write\s+(?:only\s+)?in|use\s+only)\s+([a-zA-Z0-9+#]+)\b/i,
  );
  if (match && match[1]) {
    return match[1].toLowerCase();
  }
  return null;
}

/**
 * Universal single-action guard: Under ANY circumstances, if a submit action has
 * already been executed and single-action is enforced (or in coding/workflow modes),
 * veto any subsequent submit click immediately.
 */
export function shouldBlockSingleAction(opts: {
  action: string;
  targetDesc: string;
  submitCount: number;
  forceSingleSubmit?: boolean;
}): BlockVerdict {
  const { action, targetDesc, submitCount, forceSingleSubmit } = opts;
  const act = (action || '').toLowerCase();
  const isSubmit = act === 'click' && isSubmitButtonTarget(targetDesc);

  if (isSubmit && submitCount >= 1) {
    return {
      block: true,
      reason: 'duplicate-submit-strictly-forbidden',
    };
  }

  return { block: false, reason: 'allowed' };
}
