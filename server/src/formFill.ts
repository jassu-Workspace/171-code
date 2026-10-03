/**
 * formFill.ts — FORM_FILL (exam / quiz / assignment) domain primitives.
 *
 * Pure functions only (no Hono / network access) so they are unit-testable
 * with node:test. Wired into server/src/index.ts for classification,
 * prompting, and the per-field done-evidence gate.
 */

export interface HistoryItem {
  action: string;
  target?: string;
  value?: string;
}

// ---------------------------------------------------------------------------
// Detection
// ---------------------------------------------------------------------------

const EXAM_KEYWORDS = [
  'exam',
  'quiz',
  'question paper',
  'test paper',
  'assignment',
  'answer sheet',
  'answer key',
  'write the answer',
  'write your answer',
  'write an answer',
  'write answers',
  'answer the question',
  'answer all',
  'answer each',
  'fill every answer',
  'fill in the answer',
  'fill the answer',
  'response field',
  'essay',
  'exam portal',
  'mock test',
];

/** Domains that own their keywords — never let FORM_FILL steal them. */
const CODING_MARKERS = [
  'leetcode', 'hackerrank', 'codechef', 'hackerearth', 'codeforces', 'geeksforgeeks',
  'palindrome', 'two sum', 'binary tree', 'linked list', 'dynamic programming',
  'solve in python', 'solve in java', 'run code', 'submit solution', 'submit code',
];

const SHOPPING_MARKERS = [
  'amazon.', 'flipkart.', 'myntra.', 'buy ', 'purchase', 'add to cart',
  'under ₹', 'under rs', 'under $', 'cheapest', 'discount', 'rating >',
];

const SOCIAL_MARKERS = [
  'linkedin', 'twitter', 'x.com', 'tweet', 'send email', 'compose email',
  'post a ', 'post on', 'share a post', 'diwali greeting', 'greeting on',
];

/** ISRO pillar markers (subset — full list lives in the classifier). */
const ISRO_MARKERS = [
  'isro', 'bhuvan', 'bhoonidhi', 'mosdac', 'vedas', 'telemetry', 'istrac',
  'netra', 'cartosat', 'risat', 'gaganyaan', 'chandrayaan', 'pslv', 'lvm3',
];

export function detectFormFillTask(task: string, _maskedDom?: string): boolean {
  const lower = (task || '').toLowerCase();
  if (CODING_MARKERS.some((k) => lower.includes(k))) return false;
  if (SHOPPING_MARKERS.some((k) => lower.includes(k))) return false;
  if (SOCIAL_MARKERS.some((k) => lower.includes(k))) return false;
  if (ISRO_MARKERS.some((k) => lower.includes(k))) return false;
  return EXAM_KEYWORDS.some((k) => lower.includes(k));
}

// ---------------------------------------------------------------------------
// Submission history analysis (mirrors the client-side rule)
// ---------------------------------------------------------------------------

const SUBMIT_TARGET_RE = /post|send|submit|publish|tweet|reply|share-actions|finish|complete test/i;
const OPENER_RE = /start a post|create a post|write a post|start writing|new post|compose|new tweet|new message|start a discussion/i;

/**
 * Field key typed into immediately before the most recent submit click.
 * Null when nothing substantial was typed (callers stay conservative).
 */
export function submittedFieldKeyFromHistory(history: HistoryItem[]): string | null {
  for (let i = history.length - 1; i >= 0; i--) {
    const h = history[i];
    const act = (h.action || '').toLowerCase();
    const text = `${h.target || ''} ${h.value || ''}`;
    if (act === 'click' && SUBMIT_TARGET_RE.test(text) && !OPENER_RE.test(text)) {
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
// Per-field done-evidence gate
// ---------------------------------------------------------------------------

export interface FieldEvidence {
  ok: boolean;
  missing: string;
}

interface DomField {
  id: string;
  filled: boolean;
}

/**
 * Parse answer fields out of the masked DOM. A field counts as filled when
 * it carries a value, typed-content marker, or any non-placeholder text —
 * and as empty when it shows the `(empty input` sentinel the scraper emits.
 */
export function parseAnswerFields(maskedDom: string): DomField[] {
  const fields: DomField[] = [];
  const lines = (maskedDom || '').split('\n');
  for (const line of lines) {
    const idMatch = line.match(/\[([\w-]+)\]\s*<(input|textarea|select)\b/i);
    if (!idMatch) continue;
    const id = idMatch[1];
    if (/^R\d+$/i.test(id)) continue;
    const empty =
      line.includes('(empty input') ||
      /placeholder="[^"]*"\s*>\s*\(?\s*$/.test(line);
    fields.push({ id, filled: !empty });
  }
  return fields;
}

function hasSubmitClick(history: HistoryItem[]): boolean {
  return history.some((a) => {
    const act = (a.action || '').toLowerCase();
    const text = `${a.target || ''} ${a.value || ''}`;
    return act === 'click' && SUBMIT_TARGET_RE.test(text) && !OPENER_RE.test(text);
  });
}

/**
 * A form-fill `done` is valid only when every observed answer field is
 * filled AND the paper was submitted (submit click), or when the scratchpad
 * explicitly records completion. Anything else names the empty fields.
 */
export function checkFormFillEvidence(
  action: Record<string, unknown>,
  maskedDom: string,
  scratchpad: Record<string, unknown> | null,
  actionHistory: HistoryItem[],
  _step: number,
): FieldEvidence {
  const sp = (scratchpad || {}) as Record<string, any>;
  const ff = sp.formFill as Record<string, any> | undefined;
  if (ff?.allFieldsFilled === true) {
    return { ok: true, missing: '' };
  }
  if (sp?.verificationGate?.satisfied === true) {
    return { ok: true, missing: '' };
  }

  const fields = parseAnswerFields(maskedDom);
  const empty = fields.filter((f) => !f.filled);
  if (fields.length > 0 && empty.length === 0) {
    if (hasSubmitClick(actionHistory) || ff?.submitted === true) {
      return { ok: true, missing: '' };
    }
    return {
      ok: false,
      missing: `all ${fields.length} answer fields are filled but no submit click was observed (click Submit / Finish and confirm)`,
    };
  }
  if (empty.length > 0) {
    const names = empty
      .slice(0, 5)
      .map((f) => f.id)
      .join(', ');
    const total = fields.length;
    const done = total - empty.length;
    return {
      ok: false,
      missing: `${empty.length} of ${total} answer fields still empty (e.g. ${names}); filled ${done}/${total} so far — keep filling before concluding`,
    };
  }

  // No fields visible in the DOM: require typed evidence + submit click.
  const typed = actionHistory.some((a) => {
    const act = (a.action || '').toLowerCase();
    return (act === 'type' || act === 'fill') && (a.value || '').length > 15;
  });
  if (typed && hasSubmitClick(actionHistory)) {
    return { ok: true, missing: '' };
  }
  void action;
  return {
    ok: false,
    missing: 'no answer fields observed and no typed-then-submitted evidence (fill each answer field, then submit)',
  };
}
