import { describe, expect, it } from 'vitest';
import type { ElementInfo, PageSnapshot } from '../../src/content/snapshot';
import { PayloadError, buildStepRequest } from '../../src/redact/payload';
import { TokenMap } from '../../src/redact/tokens';
import type { SpanHit, SpanStage } from '../../src/worker/analyze';

const el = (id: string, over: Partial<ElementInfo> = {}): ElementInfo => ({
  id, role: 'textbox', tag: 'input', label: '', text: '', value: '', bbox: { x: 10, y: 10, w: 100, h: 20 },
  editable: true, domType: null, inputType: 'text', formHasSecret: false, ...over,
});

const snap = (over: Partial<PageSnapshot> = {}): PageSnapshot => ({
  url_origin: 'https://bank.example', title: 'Profile of Priya Sharma', viewport: [1280, 720], dpr: 1, scroll: [0, 0], state: { scroll: [0, 0], epoch: 0, zoom: [1, 0, 0] }, 
  elements: [], runs: [], opaque: [], ...over,
});

const stage = (hits: SpanHit[]): SpanStage => ({
  hits, faces: [], ocr: [], unread: [], frame: { w: 1280, h: 720 }, timings: { faces: 0, ocr: 0, ner: 0, rules: 0 }, ep: {},
});

const hit = (sourceKind: SpanHit['sourceKind'], sourceId: string, field: SpanHit['field'], text: string, value: string, type: SpanHit['type']): SpanHit => {
  const start = text.indexOf(value);
  return { start, end: start + value.length, type, score: 1, source: 'rule', sourceKind, sourceId, field, value };
};

const base = { sessionId: '0b6d3f1e-5c2a-4e7b-9d1f-2a3b4c5d6e7f', step: 0, history: [], jpegB64: 'AAAA', redactions: [], cssToOut: 1 };

describe('buildStepRequest', () => {
  it('tokenizes goal, title, labels and values; keeps vault values out', () => {
    const tokens = new TokenMap({ NAME: 'Priya Sharma', EMAIL: 'priya@example.in' });
    const s = snap({
      elements: [
        el('e1', { label: 'Email', text: 'priya@example.in', value: 'priya@example.in', domType: 'EMAIL' }),
        el('e2', { label: 'Given name', text: 'Priya', value: 'Priya', domType: 'PERSON' }),
        el('e3', { role: 'button', tag: 'button', label: 'Submit', text: 'Submit', editable: false, inputType: null }),
      ],
    });
    const goal = 'Email priya@example.in the statement';
    const req = buildStepRequest({
      ...base, goal, snap: s, tokens,
      stage: stage([
        hit('goal', 'goal', 'text', goal, 'priya@example.in', 'EMAIL'),
        hit('title', 'title', 'text', s.title, 'Priya Sharma', 'PERSON'),
        hit('element', 'e1', 'text', 'priya@example.in', 'priya@example.in', 'EMAIL'),
      ]),
    });
    const json = JSON.stringify(req);
    expect(json).not.toContain('priya@example.in');
    expect(json).not.toContain('Priya');
    expect(req.goal).toBe('Email ⟦VAULT.EMAIL⟧ the statement');
    expect(req.page.title).toBe('Profile of ⟦VAULT.NAME⟧');
    expect(req.elements.find((e) => e.id === 'e2')?.text).toBe('⟦PERSON_1⟧');
    expect(req.elements.find((e) => e.id === 'e1')?.sensitive).toBe(true);
    expect(req.elements.find((e) => e.id === 'e3')?.sensitive).toBe(false);
    expect(req.vault_keys).toEqual(['VAULT.NAME', 'VAULT.EMAIL']);
  });

  it('sends only the origin and rejects non-http pages', () => {
    const tokens = new TokenMap({});
    const req = buildStepRequest({ ...base, goal: 'go', snap: snap(), tokens, stage: stage([]) });
    expect(req.page.url_origin).toBe('https://bank.example');
    expect(() => buildStepRequest({ ...base, goal: 'go', snap: snap({ url_origin: 'null' }), tokens, stage: stage([]) })).toThrow(PayloadError);
  });

  it('caps elements at 400 in reading order and scales boxes', () => {
    const many = Array.from({ length: 450 }, (_, i) => el(`e${i + 1}`, { bbox: { x: 5, y: 450 - i, w: 10, h: 10 } }));
    const req = buildStepRequest({ ...base, cssToOut: 2, goal: 'go', snap: snap({ elements: many }), tokens: new TokenMap({}), stage: stage([]) });
    expect(req.elements).toHaveLength(400);
    expect(req.elements[0]!.id).toBe('e450');
    expect(req.elements[0]!.bbox).toEqual([10, 2, 20, 20]);
  });

  it('never cuts a token in half when truncating', () => {
    const long = `${'a'.repeat(495)} priya@example.in`;
    const tokens = new TokenMap({});
    const req = buildStepRequest({
      ...base, goal: 'go', tokens,
      snap: snap({ elements: [el('e1', { text: long, value: long })] }),
      stage: stage([hit('element', 'e1', 'text', long, 'priya@example.in', 'EMAIL')]),
    });
    const t = req.elements[0]!.text;
    expect(t.length).toBeLessThanOrEqual(500);
    expect(t.lastIndexOf('⟦')).toBeLessThanOrEqual(t.lastIndexOf('⟧'));
  });
});
