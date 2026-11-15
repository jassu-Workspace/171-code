import type { ElementInfo } from '../content/snapshot';
import type { TokenMap } from '../redact/tokens';
import type { PiiType, VaultKey } from '../shared/pii-types';

export type Rehydrated = { kind: 'ok'; value: string; vaultKeys: VaultKey[] } | { kind: 'needs_user'; reason: string };

const LABEL: Partial<Record<PiiType, RegExp>> = {
  EMAIL: /e-?mail/i,
  PHONE: /phone|mobile|\btel\b|contact no/i,
  // A person's name field, not username / company name / file name / search-by-name.
  PERSON: /^(?!.*\b(user|company|business|file|search|nick|display|screen)\b)(?!.*username).*\bname\b/i,
  DOB: /birth|\bdob\b/i,
  ADDRESS: /address|street|city|locality/i,
  PINCODE: /pin ?code|postal|\bzip\b|\bpin\b/i,
  PAN: /\bpan\b/i,
  AADHAAR: /aadha?ar|\buid\b/i,
  UPI: /\bupi\b|\bvpa\b/i,
  IFSC: /ifsc/i,
};

/** A value of `type` may be typed into `target`: its DOM type matches, or (no DOM type) its label says so. */
export function typeCompatible(type: PiiType, target: ElementInfo): boolean {
  if (target.domType) return target.domType === type;
  const re = LABEL[type];
  return re ? re.test(target.label) : false;
}

/**
 * Replace tokens in a server-provided `type` text with real values, locally.
 * A secret only goes into a field of its own kind; anything else needs the user. This is what stops a
 * prompt-injected page from getting the vault typed into, say, its search box.
 */
export function rehydrate(text: string, target: ElementInfo, tokens: TokenMap): Rehydrated {
  let failure: string | null = null;
  const vaultKeys = new Set<VaultKey>();
  const value = text.replace(/⟦([^⟧]*)⟧/g, (whole, name: string) => {
    const entry = tokens.resolve(name);
    if (!entry) {
      failure ??= `unknown token ${whole}`;
      return whole;
    }
    if (!typeCompatible(entry.type, target)) {
      // Only the element id: the label is raw page text and this reason is sent back in history.
      failure ??= `${entry.type} value does not belong in element ${target.id}`;
      return whole;
    }
    if (entry.vaultKey) vaultKeys.add(entry.vaultKey);
    return entry.value;
  });
  return failure ? { kind: 'needs_user', reason: failure } : { kind: 'ok', value, vaultKeys: [...vaultKeys] };
}
