import type { PiiType } from '../shared/pii-types';

const AUTOCOMPLETE: ReadonlyArray<[RegExp, PiiType]> = [
  [/^cc-number$/, 'CARD'],
  [/^cc-csc$/, 'CVV'],
  [/^cc-exp/, 'CARD_EXPIRY'],
  [/^email$/, 'EMAIL'],
  [/^tel/, 'PHONE'],
  [/^bday/, 'DOB'],
  [/^(street-address|address-line\d|address-level\d)$/, 'ADDRESS'],
  [/^postal-code$/, 'PINCODE'],
  [/^(name|given-name|family-name|additional-name|cc-name)$/, 'PERSON'],
  [/^one-time-code$/, 'OTP'],
  [/^(current-password|new-password)$/, 'PASSWORD'],
];

const HINTS: ReadonlyArray<[RegExp, PiiType]> = [
  [/aadhaar|aadhar|\buid\b/i, 'AADHAAR'],
  [/(^|[^a-z])pan([^a-z]|$)/i, 'PAN'],
  [/otp/i, 'OTP'],
  [/cvv|cvc/i, 'CVV'],
  [/ifsc/i, 'IFSC'],
  [/upi|vpa/i, 'UPI'],
  [/account.?(no|num)/i, 'BANK_ACCOUNT'],
  [/password|passwd/i, 'PASSWORD'],
];

function labelText(el: Element): string {
  const labels = (el as HTMLInputElement).labels;
  return labels ? Array.from(labels, (l) => l.textContent ?? '').join(' ') : '';
}

/** PII type implied by the element's own markup (type, autocomplete, name/id/label hints), or null. */
export function domSensitiveType(el: Element): PiiType | null {
  if (el instanceof HTMLInputElement && el.type === 'password') return 'PASSWORD';
  const ac = (el.getAttribute('autocomplete') ?? '').toLowerCase().split(/\s+/);
  for (const token of ac) for (const [re, type] of AUTOCOMPLETE) if (re.test(token)) return type;
  const hint = ['name', 'id', 'aria-label', 'placeholder'].map((a) => el.getAttribute(a) ?? '').join(' ') + ' ' + labelText(el);
  for (const [re, type] of HINTS) if (re.test(hint)) return type;
  return null;
}
