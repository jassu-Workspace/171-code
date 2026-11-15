import { VAULT_TYPE, type PiiType, type VaultKey } from '../shared/pii-types';

export type Vault = Partial<Record<VaultKey, string>>;
export type TokenEntry = { value: string; type: PiiType; sourceIds: Set<string>; vaultKey?: VaultKey; strong: boolean };
/** Where a value was found. NER-only finds are probabilistic ("weak"): redacted, but not leak-gate secrets. */
export type TokenSource = 'rule' | 'dom' | 'ner' | 'ocr' | 'face';

const NUMERIC: ReadonlySet<PiiType> = new Set(['PHONE', 'AADHAAR', 'CARD', 'CVV', 'BANK_ACCOUNT', 'PINCODE', 'OTP']);
const UPPER: ReadonlySet<PiiType> = new Set(['PAN', 'IFSC']);

/** Canonical form used to decide "same value". */
export function normalizeValue(value: string, type: PiiType): string {
  const v = value.normalize('NFKC').trim();
  if (NUMERIC.has(type)) {
    const d = v.replace(/\D/g, '');
    // Indian numbers with +91 / 0 prefixes compare on the last 10 digits.
    return type === 'PHONE' && d.length > 10 ? d.slice(-10) : d;
  }
  if (UPPER.has(type)) return v.toUpperCase().replace(/\s+/g, '');
  return v.toLowerCase().replace(/\s+/g, ' ');
}

const strip = (token: string): string => token.replace(/^⟦/, '').replace(/⟧$/, '');

/**
 * Maps real PII values to placeholder tokens for one task. Values never leave this object
 * except through `resolve` (local rehydration) and `secrets` (local leak gate).
 */
export class TokenMap {
  private readonly byKey = new Map<string, string>();
  private readonly entries = new Map<string, TokenEntry>();
  private readonly counters = new Map<PiiType, number>();
  private vault: Vault;

  constructor(vault: Vault) {
    this.vault = { ...vault };
  }

  tokenFor(value: string, type: PiiType, sourceId: string, source: TokenSource = 'rule'): string {
    const norm = normalizeValue(value, type);
    const key = `${type}\u0000${norm}`;
    const existing = this.byKey.get(key);
    if (existing) {
      const e = this.entries.get(existing);
      if (e) {
        e.sourceIds.add(sourceId);
        if (source !== 'ner') e.strong = true;
      }
      return `⟦${existing}⟧`;
    }
    const vaultKey = this.matchVault(norm, type);
    let name: string;
    if (vaultKey) {
      name = `VAULT.${vaultKey}`;
    } else {
      const n = (this.counters.get(type) ?? 0) + 1;
      this.counters.set(type, n);
      name = `${type}_${n}`;
    }
    const entry: TokenEntry = { value: vaultKey ? (this.vault[vaultKey] ?? value) : value, type, sourceIds: new Set([sourceId]), strong: source !== 'ner' || vaultKey !== undefined };
    if (vaultKey) entry.vaultKey = vaultKey;
    this.entries.set(name, entry);
    this.byKey.set(key, name);
    return `⟦${name}⟧`;
  }

  /** Entry for a token (`⟦EMAIL_1⟧`, `EMAIL_1`, `⟦VAULT.EMAIL⟧`), including vault keys never seen on the page. */
  resolve(token: string): TokenEntry | undefined {
    const name = strip(token);
    const hit = this.entries.get(name);
    if (hit) return hit;
    const m = /^VAULT\.([A-Z]+)$/.exec(name);
    const key = m?.[1] as VaultKey | undefined;
    const value = key ? this.vault[key] : undefined;
    return key && value ? { value, type: VAULT_TYPE[key], sourceIds: new Set(), vaultKey: key, strong: true } : undefined;
  }

  vaultKeys(): VaultKey[] {
    return (Object.keys(this.vault) as VaultKey[]).filter((k) => Boolean(this.vault[k]));
  }

  /** Raw values this task must never send: vault values and every non-NER detection. */
  secrets(): string[] {
    const s = new Set<string>();
    for (const e of this.entries.values()) if (e.strong) s.add(e.value);
    for (const v of Object.values(this.vault)) if (v) s.add(v);
    return [...s];
  }

  clear(): void {
    this.byKey.clear();
    this.entries.clear();
    this.counters.clear();
    this.vault = {};
  }

  private matchVault(norm: string, type: PiiType): VaultKey | undefined {
    for (const k of this.vaultKeys()) {
      const v = this.vault[k];
      if (v && VAULT_TYPE[k] === type && normalizeValue(v, type) === norm) return k;
    }
    return undefined;
  }
}
