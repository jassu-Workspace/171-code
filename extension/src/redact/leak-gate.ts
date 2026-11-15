import type { PiiType } from '../shared/pii-types';
import { findPatternPii } from '../pii/patterns';
import { digitsOnly } from '../pii/validators';

export type LeakHit = { path: string; type: PiiType | 'SECRET'; sample: string };

/** Fields that never carry page/user text. */
const SKIP_PATHS = new Set(['$.screenshot_jpeg_b64']);
const NO_PATTERN_PATHS = new Set(['$.session_id', '$.page.url_origin']);
/** Fields the extension fills from fixed vocabularies (token names, enums, ids): never page or user text. */
const STRUCTURAL = [
  /^\$\.redactions\[\d+\]\.(token|type|source)$/,
  /^\$\.elements\[\d+\]\.(id|role)$/,
  /^\$\.history\[\d+\]\.action\.(type|element_id|direction)$/,
  /^\$\.vault_keys\[\d+\]$/,
];
const structural = (path: string) => STRUCTURAL.some((re) => re.test(path));
const MIN_TEXT_SECRET = 4;
const MIN_DIGIT_SECRET = 6;

const mask = (s: string): string => (s.length <= 2 ? '**' : '*'.repeat(Math.min(12, s.length - 2)) + s.slice(-2));
const norm = (s: string): string => s.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ');
const stripTokens = (s: string): string => s.replace(/⟦[^⟧]*⟧/g, ' ');

function* strings(v: unknown, path: string): Generator<[string, string]> {
  if (SKIP_PATHS.has(path)) return;
  if (typeof v === 'string') yield [path, v];
  else if (Array.isArray(v)) for (let i = 0; i < v.length; i++) yield* strings(v[i], `${path}[${i}]`);
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) yield* strings(x, `${path}.${k}`);
}

/**
 * Last line of defence before a request leaves the device: rule-detected PII or any known secret
 * (vault value or detected value) in any string field except the screenshot. Any hit blocks the send.
 */
export function findLeaks(payloadJson: string, secrets: readonly string[]): LeakHit[] {
  const prepared = secrets
    .map((s) => {
      const text = norm(s.trim());
      // Numeric secrets (phone, Aadhaar, card…) are also matched digits-only, so re-formatting can't hide them.
      const numeric = /^[\d\s+()./-]+$/.test(text) && digitsOnly(text).length >= MIN_DIGIT_SECRET;
      return { text, digits: numeric ? digitsOnly(text) : '' };
    })
    .filter((s) => s.text.length >= MIN_TEXT_SECRET || s.digits);
  const hits: LeakHit[] = [];
  for (const [path, raw] of strings(JSON.parse(payloadJson) as unknown, '$')) {
    if (structural(path)) continue;
    const s = stripTokens(raw);
    if (!NO_PATTERN_PATHS.has(path)) {
      for (const span of findPatternPii(s)) hits.push({ path, type: span.type, sample: mask(s.slice(span.start, span.end)) });
    }
    const n = norm(s);
    const d = digitsOnly(s);
    for (const sec of prepared) {
      if ((sec.text.length >= MIN_TEXT_SECRET && n.includes(sec.text)) || (sec.digits && d.includes(sec.digits))) {
        hits.push({ path, type: 'SECRET', sample: mask(sec.text) });
        break;
      }
    }
  }
  return hits;
}
