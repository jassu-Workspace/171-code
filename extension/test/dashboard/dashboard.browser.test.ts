import { afterEach, describe, expect, it } from 'vitest';
import { createDashboard } from '../../src/dashboard/render.js';
import type { Snapshot, StepRecord } from '../../src/shared/telemetry';

let root: HTMLElement;
afterEach(() => root?.remove());
const mount = () => {
  root = document.body.appendChild(document.createElement('div'));
  return createDashboard(root);
};
const text = (sel: string) => root.querySelector(sel)?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
const tile = (label: string) =>
  Array.from(root.querySelectorAll('.kpi')).find((k) => k.querySelector('.kpi-label')?.textContent === label)?.querySelector('.kpi-value')?.textContent ?? '';

const step = (n: number, over: Partial<StepRecord> = {}): StepRecord => ({
  n, at: Date.UTC(2026, 10, 15, 10, 0, n), origin: 'http://localhost:5173', title: 'KYC',
  timings: { observe: 12, analyze: 210, redact: 34, gate: 3, server: 883 }, totalMs: 1142, heapBytes: 12_000_000,
  modelBytes: 50_340_000, ep: { faces: 'wasm', ocrDet: 'wasm', ocrRec: 'wasm', ner: 'wasm' },
  frame: { w: 1280, h: 800 }, scale: 1,
  detections: [
    { type: 'EMAIL', source: 'rule', box: [100, 100, 200, 30] },
    { type: 'FACE', source: 'face', box: [600, 80, 60, 70] },
  ],
  redactions: [{ token: 'EMAIL_1', type: 'EMAIL', bbox: [98, 98, 204, 34], source: 'dom' }],
  elements: 6, requestBytes: 71_000, imageBytes: 52_000, request: { goal: 'Fill the form', step: n - 1 },
  sent: new Blob(['s'], { type: 'image/jpeg' }), original: new Blob(['o'], { type: 'image/jpeg' }),
  action: { type: 'click', element_id: 'e3' }, verdict: 'allow', confidence: 0.62,
  ...over,
});

const snap = (over: Partial<Snapshot> = {}): Snapshot => ({
  status: { state: 'done', goal: 'Fill the form', steps: 2, summary: 'ok' },
  steps: [step(1), step(2, { totalMs: 900, timings: { observe: 10, analyze: 150, redact: 30, gate: 2, server: 708 } })],
  log: [{ at: Date.UTC(2026, 10, 15, 10, 0, 3), tone: 'ok', text: 'DONE after 2 step(s): ok' }],
  engine: { ep: { faces: 'wasm', ocrDet: 'wasm', ocrRec: 'wasm', ner: 'wasm' }, modelBytes: 50_340_000 },
  ...over,
});

describe('dashboard', () => {
  it('shows an empty state until a run arrives', () => {
    const d = mount();
    d.update({ status: { state: 'idle', steps: 0 }, steps: [], log: [] });
    expect(text('.empty-state')).toMatch(/side panel/i);
    expect(root.querySelectorAll('.kpi').length).toBe(0);
  });

  it('KPI tiles summarise the run', () => {
    mount().update(snap());
    expect(tile('Steps')).toBe('2');
    expect(tile('Last step')).toBe('900 ms');
    expect(tile('On-device time')).toBe('192 ms');
    expect(tile('Planner time')).toBe('708 ms');
    expect(tile('Panel memory')).toBe('12.0 MB');
    expect(tile('Models on device')).toBe('50.3 MB');
    expect(tile('PII hidden')).toBe('4');
    expect(tile('Leak gate')).toBe('Passed');
    expect(tile('Planner confidence')).toBe('62%');
    expect(text('.status-pill')).toBe('Done');
  });

  it('leak gate shows Blocked when the run was blocked', () => {
    mount().update(snap({ status: { state: 'blocked', steps: 1, summary: 'blocked by leak gate' } }));
    expect(tile('Leak gate')).toBe('Blocked');
  });

  it('latency chart: one stacked bar per step, five phases, legend, tooltip and table', () => {
    mount().update(snap());
    const chart = root.querySelector('[data-chart="latency"]')!;
    const bars = chart.querySelectorAll('[data-bar]');
    expect(bars.length).toBe(2);
    expect(bars[0]!.querySelectorAll('[data-seg]').length).toBe(5);
    expect(Array.from(chart.querySelectorAll('.legend li'), (li) => li.textContent)).toEqual(['Observe', 'Analyze', 'Redact', 'Leak gate', 'Planner']);
    const seg = bars[1]!.querySelector('[data-seg="server"]')!;
    seg.dispatchEvent(new PointerEvent('pointerenter', { bubbles: true, clientX: 50, clientY: 50 }));
    expect(chart.querySelector('.tooltip')!.textContent).toContain('Step 2');
    expect(chart.querySelector('.tooltip')!.textContent).toContain('Planner');
    expect(chart.querySelector('.tooltip')!.textContent).toContain('708 ms');
    expect(chart.querySelectorAll('table tbody tr').length).toBe(2);
  });

  it('PII chart lists types by count across the run', () => {
    mount().update(snap());
    const rows = Array.from(
      root.querySelectorAll('[data-chart="pii"] [data-row]'),
      (r) => `${r.querySelector('.hbar-label')?.textContent} ${r.querySelector('.hbar-value')?.textContent}`,
    );
    expect(rows).toEqual(['EMAIL 2', 'FACE 2']);
  });

  it('shows the local capture with detection boxes next to the sent image of the latest step', () => {
    mount().update(snap());
    const imgs = root.querySelectorAll('.shots img');
    expect(imgs.length).toBe(2);
    for (const img of imgs) expect(img.getAttribute('src')).toMatch(/^blob:/);
    expect(root.querySelectorAll('.overlay rect').length).toBe(2);
    expect(text('.shot-picker')).toContain('Step 2');
  });

  it('steps table and activity log', () => {
    mount().update(snap());
    expect(root.querySelectorAll('[data-table="steps"] tbody tr').length).toBe(2);
    expect(text('[data-table="steps"] tbody tr:last-child')).toContain('click e3');
    expect(text('.activity')).toContain('DONE after 2 step(s): ok');
  });
});
