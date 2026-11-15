import { describe, expect, it } from 'vitest';
import type { PageSnapshot } from '../../src/content/snapshot';
import type { PiiSpan } from '../../src/pii/patterns';
import { findSpans, toDetections, type Models, type SpanStage } from '../../src/worker/analyze';

const snap: PageSnapshot = {
  url_origin: 'https://kyc.example', title: 'KYC', viewport: [1280, 720], dpr: 1, scroll: [0, 0], state: { scroll: [0, 0], epoch: 0, zoom: [1, 0, 0] },  runs: [], opaque: [],
  elements: [{ id: 'e1', role: 'textbox', tag: 'input', label: 'PAN', text: 'Priya Sharma', value: 'Priya Sharma', bbox: { x: 0, y: 0, w: 9, h: 9 }, editable: true, domType: null, inputType: 'text', formHasSecret: false }],
};

/** NER fake that tags every whole word "PAN" and "Priya Sharma" as PERSON, wherever it is. */
const models = {
  faces: { detect: () => Promise.resolve([]), ep: 'wasm' },
  ocr: { readRegions: () => Promise.resolve({ lines: [], unread: [] }), ep: { det: 'wasm', rec: 'wasm' } },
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

  it('propagates every detected value to all other text, labels included (I2)', async () => {
    const s3: PageSnapshot = {
      ...snap,
      runs: [
        { id: 'r1', text: 'Message from Priya Sharma', rects: [], blockTag: 'p' },
        { id: 'r2', text: 'Email of Priya Sharma', rects: [], blockTag: 'label' },
      ],
      elements: [{ ...snap.elements[0]!, label: 'Reply to Priya Sharma', text: '' }],
    };
    const stage = await findSpans({ width: 1280, height: 720 } as ImageBitmap, s3, 'go', models);
    const where = stage.hits.filter((h) => h.value === 'Priya Sharma').map((h) => `${h.sourceId}:${h.field}`).sort();
    expect(where).toEqual(['e1:label', 'r1:text', 'r2:text']);
  });

  it('OCR hits are padded by a character width each side (I5)', () => {
    const stage: SpanStage = {
      hits: [{ start: 6, end: 18, type: 'PERSON', score: 1, source: 'ner', sourceKind: 'ocr', sourceId: '0', field: 'text', value: 'RAMESH KUMAR' }],
      faces: [], unread: [], frame: { w: 1280, h: 720 }, timings: { faces: 0, ocr: 0, ner: 0, rules: 0 }, ep: {},
      ocr: [{ text: 'Name: RAMESH KUMAR', box: { x: 100, y: 50, w: 180, h: 20 }, score: 0.9, regionId: 'o1', lowConfidence: false }],
    };
    const [d] = toDetections(stage, [], snap);
    // 10 px per char: span starts at 160; one char of slack each side → from 150, to the line end at 280
    expect(d!.box.x).toBeLessThanOrEqual(150);
    expect(d!.box.x + d!.box.w).toBeGreaterThanOrEqual(280);
  });

  it('boxes unread image regions and low-confidence OCR lines instead of dropping them (I4)', () => {
    const stage: SpanStage = {
      hits: [], faces: [], frame: { w: 1280, h: 720 }, timings: { faces: 0, ocr: 0, ner: 0, rules: 0 }, ep: {},
      unread: [{ x: 10, y: 10, w: 20, h: 10 }],
      ocr: [{ text: 'blurry', box: { x: 100, y: 50, w: 60, h: 20 }, score: 0.3, regionId: 'o1', lowConfidence: true }],
    };
    const boxes = toDetections(stage, [], snap).map((d) => [d.type, d.box.x, d.box.y]);
    expect(boxes).toEqual(expect.arrayContaining([['OTHER', 10, 10], ['OTHER', 100, 50]]));
  });
});
