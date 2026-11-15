import type { Vault } from '../redact/tokens';
import { VAULT_TYPE, type VaultKey } from '../shared/pii-types';
import type { PiiSpan } from './patterns';
import { digitsOnly } from './validators';

const NUMERIC: ReadonlySet<VaultKey> = new Set(['PHONE', 'AADHAAR', 'PINCODE']);
const MIN_LEN = 3;
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function patternFor(key: VaultKey, value: string): RegExp | null {
  const v = value.trim();
  if (v.length < MIN_LEN) return null;
  if (NUMERIC.has(key)) {
    let d = digitsOnly(v);
    if (key === 'PHONE' && d.length > 10) d = d.slice(-10); // +91 / 0 prefixes
    if (d.length < MIN_LEN) return null;
    return new RegExp(`(?<!\\d)${d.split('').join('[\\s-]?')}(?!\\d)`, 'g');
  }
  const body = v.split(/\s+/).map(esc).join('\\s+');
  return new RegExp(`(?<![\\p{L}\\p{N}])${body}(?![\\p{L}\\p{N}])`, 'giu');
}

/**
 * The user's own saved values, wherever they appear on screen. Exact (case/whitespace/separator-insensitive)
 * matching: the device knows these values, so it never has to guess them with NER.
 */
export function findVaultSpans(text: string, vault: Vault): PiiSpan[] {
  const out: PiiSpan[] = [];
  for (const [key, value] of Object.entries(vault) as [VaultKey, string | undefined][]) {
    const re = value ? patternFor(key, value) : null;
    if (!re) continue;
    for (const m of text.matchAll(re)) out.push({ start: m.index, end: m.index + m[0].length, type: VAULT_TYPE[key], score: 1, source: 'rule' });
  }
  return out;
}
