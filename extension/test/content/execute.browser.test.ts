import { createElement, useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { executeAction } from '../../src/content/execute';
import { snapshotPage } from '../../src/content/snapshot';

afterEach(() => {
  document.body.innerHTML = '';
});

const idOf = (pred: (label: string) => boolean) => snapshotPage(document, window).elements.find((e) => pred(e.label))!.id;

describe('executeAction', () => {
  it('types into a React 19 controlled input and React state updates', async () => {
    const seen: string[] = [];
    function Form() {
      const [v, setV] = useState('');
      seen.push(v);
      return createElement('input', { 'aria-label': 'Email', value: v, onChange: (e: { target: { value: string } }) => setV(e.target.value) });
    }
    const host = document.body.appendChild(document.createElement('div'));
    flushSync(() => createRoot(host).render(createElement(Form)));
    const r = await executeAction({ type: 'type', element_id: idOf((l) => l === 'Email'), value: 'priya@example.in' }, document, window);
    expect(r).toEqual({ ok: true });
    await new Promise((res) => setTimeout(res, 20));
    expect(seen.at(-1)).toBe('priya@example.in');
    expect((host.querySelector('input') as HTMLInputElement).value).toBe('priya@example.in');
  });

  it('selects an option by visible text', async () => {
    document.body.innerHTML = '<label>State <select><option value="ka">Karnataka</option><option value="mh">Maharashtra</option></select></label>';
    let changed = 0;
    document.querySelector('select')!.addEventListener('change', () => changed++);
    const r = await executeAction({ type: 'select', element_id: idOf((l) => l.startsWith('State')), value: 'maharashtra' }, document, window);
    expect(r).toEqual({ ok: true });
    expect(document.querySelector('select')!.value).toBe('mh');
    expect(changed).toBe(1);
  });

  it('click fires the handler exactly once', async () => {
    document.body.innerHTML = '<button>Go</button>';
    let clicks = 0;
    document.querySelector('button')!.addEventListener('click', () => clicks++);
    expect(await executeAction({ type: 'click', element_id: idOf((l) => l === 'Go') }, document, window)).toEqual({ ok: true });
    expect(clicks).toBe(1);
  });

  it('types into contenteditable', async () => {
    document.body.innerHTML = '<div contenteditable="true" aria-label="Reply" style="min-height:20px"></div>';
    await executeAction({ type: 'type', element_id: idOf((l) => l === 'Reply'), value: 'Payment done' }, document, window);
    expect(document.querySelector('[contenteditable]')!.textContent).toBe('Payment done');
  });

  it('reports a missing element instead of throwing', async () => {
    snapshotPage(document, window);
    expect(await executeAction({ type: 'click', element_id: 'e42' }, document, window)).toEqual({ ok: false, error: 'element e42 not found' });
  });

  it('rejects select with no matching option', async () => {
    document.body.innerHTML = '<label>Size <select><option>S</option></select></label>';
    const r = await executeAction({ type: 'select', element_id: idOf((l) => l.startsWith('Size')), value: 'XL' }, document, window);
    expect(r.ok).toBe(false);
    expect(JSON.stringify(r)).not.toContain('XL');
  });
});
