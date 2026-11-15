import type { Action } from '../shared/step';
import { elementById } from './snapshot';

/** Server action plus the locally rehydrated value. `value` never goes back to the server. */
export type ResolvedAction = Action & { value?: string };
export type ExecResult = { ok: true } | { ok: false; error: string };

const WAIT_MS = 1000;
const fail = (error: string): ExecResult => ({ ok: false, error });

function centre(el: Element): { clientX: number; clientY: number } {
  const r = el.getBoundingClientRect();
  return { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
}

function click(el: HTMLElement, win: Window): void {
  el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
  const at = { bubbles: true, cancelable: true, composed: true, view: win, ...centre(el) };
  el.dispatchEvent(new PointerEvent('pointerdown', { ...at, pointerType: 'mouse', isPrimary: true }));
  el.dispatchEvent(new MouseEvent('mousedown', at));
  if (typeof el.focus === 'function') el.focus({ preventScroll: true });
  el.dispatchEvent(new PointerEvent('pointerup', { ...at, pointerType: 'mouse', isPrimary: true }));
  el.dispatchEvent(new MouseEvent('mouseup', at));
  el.dispatchEvent(new MouseEvent('click', at));
}

/** Set a form control's value the way a user would, so React/Vue controlled inputs see it. */
function setNativeValue(el: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const desc = Object.getOwnPropertyDescriptor(proto, 'value');
  if (desc?.set) desc.set.call(el, value);
  else el.value = value;
  el.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true, inputType: 'insertText', data: value }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

function typeInto(el: HTMLElement, value: string, doc: Document): ExecResult {
  el.scrollIntoView({ block: 'center', behavior: 'instant' });
  el.focus({ preventScroll: true });
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    setNativeValue(el, value);
    return { ok: true };
  }
  if (el.isContentEditable) {
    const sel = doc.getSelection();
    const range = doc.createRange();
    range.selectNodeContents(el);
    sel?.removeAllRanges();
    sel?.addRange(range);
    // execCommand keeps the editor's undo stack and input events; fall back if the page blocks it.
    const done = doc.execCommand('insertText', false, value);
    if (!done || el.textContent !== value) el.textContent = value;
    el.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true, inputType: 'insertText', data: value }));
    return { ok: true };
  }
  return fail('element is not editable');
}

function selectOption(el: HTMLSelectElement, value: string): ExecResult {
  const want = value.trim().toLowerCase();
  const opt = Array.from(el.options).find((o) => o.value.toLowerCase() === want || o.text.trim().toLowerCase() === want);
  // Error text goes back to the server in history: never include the (rehydrated) value.
  if (!opt) return fail('no matching option');
  el.value = opt.value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
  return { ok: true };
}

/** Run one already-policy-checked action in the page. Never throws. */
export async function executeAction(a: ResolvedAction, doc: Document, win: Window): Promise<ExecResult> {
  try {
    if (a.type === 'scroll') {
      win.scrollBy({ top: (a.direction === 'up' ? -0.8 : 0.8) * win.innerHeight, behavior: 'instant' });
      return { ok: true };
    }
    if (a.type === 'wait') {
      await new Promise((r) => setTimeout(r, WAIT_MS));
      return { ok: true };
    }
    if (a.type !== 'click' && a.type !== 'type' && a.type !== 'select') return { ok: true };

    const el = a.element_id ? elementById(a.element_id) : undefined;
    if (!el || !el.isConnected) return fail(`element ${a.element_id ?? '(none)'} not found`);
    if (!(el instanceof HTMLElement)) return fail('element is not an HTML element');
    const value = a.value ?? a.text ?? '';
    if (a.type === 'click') {
      click(el, win);
      return { ok: true };
    }
    if (a.type === 'select') return el instanceof HTMLSelectElement ? selectOption(el, value) : fail('element is not a select');
    return typeInto(el, value, doc);
  } catch (e) {
    return fail(e instanceof Error ? e.message : String(e));
  }
}
