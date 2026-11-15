import { describe, expect, it } from 'vitest';
import type { ElementInfo, PageSnapshot } from '../../src/content/snapshot';
import { checkAction } from '../../src/policy/policy';
import { rehydrate } from '../../src/policy/rehydrate';
import { TokenMap } from '../../src/redact/tokens';

const el = (id: string, over: Partial<ElementInfo> = {}): ElementInfo => ({
  id, role: 'textbox', tag: 'input', label: '', text: '', value: '', bbox: { x: 0, y: 0, w: 10, h: 10 },
  editable: true, domType: null, inputType: 'text', formHasSecret: false, ...over,
});

const snap: PageSnapshot = {
  url_origin: 'https://shop.example', title: 't', viewport: [1280, 720], dpr: 1, scroll: [0, 0], state: { scroll: [0, 0], epoch: 0, zoom: [1, 0, 0] },  runs: [], opaque: [],
  elements: [
    el('e1', { label: 'Search', inputType: 'search' }),
    el('e2', { label: 'Email', domType: 'EMAIL' }),
    el('e3', { label: 'Contact email' }),
    el('e4', { role: 'button', tag: 'button', label: 'Sign in', editable: false, inputType: null, formHasSecret: true }),
    el('e5', { role: 'button', tag: 'button', label: 'Place order', editable: false, inputType: null }),
    el('e6', { role: 'link', tag: 'a', label: 'Next page', editable: false, inputType: null }),
    el('e7', { role: 'button', tag: 'button', label: 'Proceed to checkout', editable: false, inputType: null }),
  ],
};

describe('checkAction', () => {
  it('allows a plain click', () => {
    expect(checkAction({ type: 'click', element_id: 'e6' }, snap, 0)).toEqual({ kind: 'allow' });
  });
  it('rejects unknown elements and missing element ids', () => {
    expect(checkAction({ type: 'click', element_id: 'e99' }, snap, 0).kind).toBe('reject');
    expect(checkAction({ type: 'type', text: 'x' }, snap, 0).kind).toBe('reject');
  });
  it('rejects typing into a non-editable element', () => {
    expect(checkAction({ type: 'type', element_id: 'e6', text: 'x' }, snap, 0).kind).toBe('reject');
  });
  it('rejects at the 25-step cap', () => {
    expect(checkAction({ type: 'click', element_id: 'e6' }, snap, 25).kind).toBe('reject');
  });
  it('rejects non-https navigation', () => {
    expect(checkAction({ type: 'navigate', url: 'http://evil.example/' }, snap, 0).kind).toBe('reject');
    expect(checkAction({ type: 'navigate', url: 'javascript:alert(1)' }, snap, 0).kind).toBe('reject');
  });
  it('cross-origin navigate needs confirm, same-origin is allowed', () => {
    expect(checkAction({ type: 'navigate', url: 'https://evil.example/x' }, snap, 0).kind).toBe('confirm');
    expect(checkAction({ type: 'navigate', url: 'https://shop.example/cart' }, snap, 0).kind).toBe('allow');
  });
  it('submit inside a form with secrets needs confirm', () => {
    expect(checkAction({ type: 'click', element_id: 'e4' }, snap, 0).kind).toBe('confirm');
  });
  it('opening checkout is reversible and allowed', () => {
    expect(checkAction({ type: 'click', element_id: 'e7' }, snap, 0).kind).toBe('allow');
  });
  it('place order button needs confirm', () => {
    expect(checkAction({ type: 'click', element_id: 'e5' }, snap, 0).kind).toBe('confirm');
  });
});

describe('rehydrate', () => {
  const tokens = new TokenMap({ EMAIL: 'priya@example.in', NAME: 'Priya Sharma' });
  const byId = (id: string) => snap.elements.find((e) => e.id === id)!;

  it('rejects vault token into mismatched field', () => {
    expect(rehydrate('⟦VAULT.EMAIL⟧', byId('e1'), tokens).kind).toBe('needs_user');
  });
  it('allows a vault email into an autocomplete=email field', () => {
    expect(rehydrate('⟦VAULT.EMAIL⟧', byId('e2'), tokens)).toMatchObject({ kind: 'ok', value: 'priya@example.in' });
  });
  it('allows by label when the field has no DOM type', () => {
    expect(rehydrate('⟦VAULT.EMAIL⟧', byId('e3'), tokens)).toMatchObject({ kind: 'ok', value: 'priya@example.in' });
  });
  it('never echoes the raw page label in its reason (I3)', () => {
    const t = new TokenMap({ EMAIL: 'priya@example.in' });
    const r = rehydrate('⟦VAULT.EMAIL⟧', { ...byId('e1'), label: 'Search Ramesh Kumar' }, t);
    expect(r.kind === 'needs_user' ? r.reason : '').not.toMatch(/Ramesh/);
  });
  it('PERSON only goes into real name fields (I9)', () => {
    for (const label of ['Username', 'Company name', 'Search by name', 'File name']) {
      expect(rehydrate('⟦VAULT.NAME⟧', { ...byId('e1'), label }, tokens).kind, label).toBe('needs_user');
    }
    for (const label of ['Full name', 'Name', 'First name', 'Your name']) {
      expect(rehydrate('⟦VAULT.NAME⟧', { ...byId('e1'), label }, tokens).kind, label).toBe('ok');
    }
  });
  it('reports which vault keys a value used (I9)', () => {
    const r = rehydrate('⟦VAULT.EMAIL⟧', byId('e2'), tokens);
    expect(r.kind === 'ok' ? r.vaultKeys : null).toEqual(['EMAIL']);
  });
  it('passes plain text through and rejects unknown tokens', () => {
    expect(rehydrate('wireless mouse', byId('e1'), tokens)).toMatchObject({ kind: 'ok', value: 'wireless mouse' });
    expect(rehydrate('⟦EMAIL_9⟧', byId('e2'), tokens).kind).toBe('needs_user');
  });
  it('rehydrates a page-detected token back into its own type of field', () => {
    const t = new TokenMap({});
    const tok = t.tokenFor('ravi@x.org', 'EMAIL', 'e2');
    expect(rehydrate(`${tok}`, byId('e2'), t)).toMatchObject({ kind: 'ok', value: 'ravi@x.org' });
  });
});
