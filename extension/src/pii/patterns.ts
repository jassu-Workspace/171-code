import type { PiiType } from '../shared/pii-types';
import { digitsOnly, luhn, verhoeff } from './validators';

export type PiiSpan = { start: number; end: number; type: PiiType; score: number; source: 'rule' | 'ner' | 'dom' };

type Rule = {
  type: PiiType;
  re: RegExp;
  valid?: (m: string) => boolean;
  /** Keyword that must appear within `window` chars before the match. */
  context?: RegExp;
  window?: number;
};

const RULES: readonly Rule[] = [
  { type: 'EMAIL', re: /(?<![\w.%+-])[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}(?![\w-])/g },
  // A trailing full stop ends the sentence, not the handle; a dot followed by more letters would be an email domain.
  { type: 'UPI', re: /(?<![\w.-])[\w.-]{2,256}@[A-Za-z]{2,64}(?![\w@-]|\.\w)/g },
  { type: 'PHONE', re: /(?<![\d+])(?:\+?91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}(?!\d)/g },
  { type: 'PHONE', re: /(?<![\d+])\+[1-9]\d{7,14}(?!\d)/g },
  { type: 'AADHAAR', re: /(?<!\d)[2-9]\d{3}[\s-]?\d{4}[\s-]?\d{4}(?!\d)/g, valid: (m) => verhoeff(digitsOnly(m)) },
  { type: 'PAN', re: /(?<![A-Za-z0-9])[A-Z]{3}[ABCFGHLJPT][A-Z]\d{4}[A-Z](?![A-Za-z0-9])/g },
  { type: 'CARD', re: /(?<!\d)\d(?:[\s-]?\d){12,18}(?!\d)/g, valid: (m) => luhn(digitsOnly(m)) },
  { type: 'CVV', re: /(?<!\d)\d{3,4}(?!\d)/g, context: /\b(?:cvv|cvc|security code)\b/i, window: 40 },
  { type: 'CARD_EXPIRY', re: /(?<!\d)(?:0[1-9]|1[0-2])\s?\/\s?(?:\d{4}|\d{2})(?!\d)/g, context: /card|exp|valid|thru/i, window: 40 },
  { type: 'IFSC', re: /(?<![A-Za-z0-9])[A-Z]{4}0[A-Z0-9]{6}(?![A-Za-z0-9])/g },
  { type: 'IP', re: /(?<![\d.])(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?!\.?\d)/g },
  { type: 'DOB', re: /(?<!\d)(?:\d{1,2}[/.-]\d{1,2}[/.-]\d{4}|\d{4}-\d{2}-\d{2})(?!\d)/g, context: /\b(?:dob|d\.o\.b|birth|born)\b/i, window: 30 },
  { type: 'PINCODE', re: /(?<!\d)[1-9]\d{2}\s?\d{3}(?!\d)/g, context: /\b(?:pin|pincode|pin code|postal|zip|deliver(?:ing)? to|ship(?:ping)? to|address)\b/i, window: 40 },
  { type: 'BANK_ACCOUNT', re: /(?<!\d)\d{9,18}(?!\d)/g, context: /a\/c|\baccount\b|\bacct\b/i, window: 30 },
];

/** NFKC only when it keeps length, so offsets still index the original text. */
function normalize(text: string): string {
  const n = text.normalize('NFKC');
  return n.length === text.length ? n : text;
}

/** All rule/checksum PII in `text`. Overlaps resolve to the longest span. */
export function findPatternPii(text: string): PiiSpan[] {
  const t = normalize(text);
  const hits: PiiSpan[] = [];
  for (const r of RULES) {
    for (const m of t.matchAll(r.re)) {
      const start = m.index;
      const value = m[0];
      if (r.valid && !r.valid(value)) continue;
      if (r.context && !r.context.test(t.slice(Math.max(0, start - (r.window ?? 30)), start))) continue;
      hits.push({ start, end: start + value.length, type: r.type, score: 1, source: 'rule' });
    }
  }
  hits.sort((a, b) => b.end - b.start - (a.end - a.start) || a.start - b.start);
  const kept: PiiSpan[] = [];
  for (const h of hits) if (!kept.some((k) => h.start < k.end && k.start < h.end)) kept.push(h);
  return kept.sort((a, b) => a.start - b.start);
}
