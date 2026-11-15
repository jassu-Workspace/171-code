import type { PageSnapshot } from '../content/snapshot';
import type { Action, ActionType } from '../shared/step';

export type Verdict = { kind: 'allow' } | { kind: 'confirm'; reason: string } | { kind: 'reject'; reason: string };

export const MAX_STEPS = 25;
const ALLOWED: ReadonlySet<ActionType> = new Set(['click', 'type', 'select', 'scroll', 'navigate', 'wait', 'done', 'ask_user']);
const NEEDS_ELEMENT: ReadonlySet<ActionType> = new Set(['click', 'type', 'select']);
// Irreversible actions only: opening a checkout page is fine, paying is not.
const RISKY = /\b(pay|pay now|buy|buy now|place order|transfer|send money|delete|remove account|confirm payment)\b/i;
const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$|\.localhost$/;

/** Navigable URL: https anywhere, http only on local dev hosts. */
export function parseNavigable(url: string): URL | null {
  try {
    const u = new URL(url);
    if (u.protocol === 'https:') return u;
    if (u.protocol === 'http:' && LOCAL.test(u.hostname)) return u;
  } catch {
    // not a URL
  }
  return null;
}

/** Client-side gate on every server action. Enforced in code, independent of the model's prompt. */
export function checkAction(a: Action, snap: PageSnapshot, step: number): Verdict {
  if (!ALLOWED.has(a.type)) return { kind: 'reject', reason: `action type ${String(a.type)} not allowed` };
  if (step >= MAX_STEPS) return { kind: 'reject', reason: `step limit ${MAX_STEPS} reached` };

  if (NEEDS_ELEMENT.has(a.type)) {
    const el = a.element_id ? snap.elements.find((e) => e.id === a.element_id) : undefined;
    if (!el) return { kind: 'reject', reason: `unknown element ${a.element_id ?? '(none)'}` };
    if ((a.type === 'type' || a.type === 'select') && !el.editable) return { kind: 'reject', reason: `${el.id} is not editable` };
    if (a.type === 'click') {
      const words = `${el.label} ${el.text}`;
      if (RISKY.test(words)) return { kind: 'confirm', reason: `"${el.label || el.text}" may be irreversible (payment, order or deletion)` };
      const submitLike = el.role === 'button' || el.inputType === 'submit';
      if (submitLike && el.formHasSecret) return { kind: 'confirm', reason: 'submits a form that contains passwords, card or OTP fields' };
    }
  }

  if (a.type === 'navigate') {
    const u = a.url ? parseNavigable(a.url) : null;
    if (!u) return { kind: 'reject', reason: 'navigation needs an https URL' };
    if (u.origin !== snap.url_origin) return { kind: 'confirm', reason: `leaves this site for ${u.origin}` };
  }
  return { kind: 'allow' };
}
