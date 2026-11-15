import { describe, expect, it } from 'vitest';
import type { PageSnapshot } from '../../src/content/snapshot';
import type { PiiSpan } from '../../src/pii/patterns';
import { findSpans, type Models } from '../../src/worker/analyze';

const snap: PageSnapshot = {
  url_origin: 'https://kyc.example', title: 'KYC', viewport: [1280, 720], dpr: 1, scroll: [0, 0], runs: [], opaque: [],
  elements: [{ id: 'e1', role: 'textbox', tag: 'input', label: 'PAN', text: 'Priya Sharma', value: 'Priya Sharma', bbox: { x: 0, y: 0, w: 9, h: 9 }, editable: true, domType: null, inputType: 'text', formHasSecret: false }],
};

/** NER fake that tags every whole word "PAN" and "Priya Sharma" as PERSON, wherever it is. */
const models = {
  faces: { detect: () => Promise.resolve([]), ep: 'wasm' },
  ocr: { readRegions: () => Promise.resolve([]), ep: { det: 'wasm', rec: 'wasm' } },
  ner: {
    ep: 'wasm',
    tag: (text: string): Promise<PiiSpan[]> =>
      Promise.resolve(
        [...text.matchAll(/PAN|Priya Sharma/g)].map((m) => ({ start: m.index, end: m.index + m[0].length, type: 'PERSON' as const, score: 0.9, source: 'ner' as const })),
      ),
  },
} as unknown as Models;

describe('findSpans', () => {
  it('runs NER on values but not on UI labels', async () => {
    const stage = await findSpans({ width: 1280, height: 720 } as ImageBitmap, snap, 'go', models);
    const fields = stage.hits.filter((h) => h.sourceId === 'e1').map((h) => [h.field, h.value]);
    expect(fields).toEqual([['text', 'Priya Sharma']]);
  });

  it('still applies rules and the vault to labels', async () => {
    const s = { ...snap, elements: [{ ...snap.elements[0]!, label: 'Mail priya@example.in', text: '' }] };
    const stage = await findSpans({ width: 1280, height: 720 } as ImageBitmap, s, 'go', models, {});
    expect(stage.hits.map((h) => [h.field, h.type])).toContainEqual(['label', 'EMAIL']);
  });

  it('skips NER on label/button text runs', async () => {
    const s2: PageSnapshot = { ...snap, elements: [], runs: [{ id: 'r1', text: 'PAN', rects: [], blockTag: 'label' }, { id: 'r2', text: 'Priya Sharma', rects: [], blockTag: 'p' }] };
    const stage = await findSpans({ width: 1280, height: 720 } as ImageBitmap, s2, 'go', models);
    expect(stage.hits.map((h) => h.sourceId)).toEqual(['r2']);
  });
});
