import { describe, expect, it } from 'vitest';
import { mergeSpans } from '../../src/pii/merge';
import type { PiiSpan } from '../../src/pii/patterns';

const s = (start: number, end: number, type: PiiSpan['type'], source: PiiSpan['source'], score = 1): PiiSpan => ({
  start, end, type, source, score,
});

describe('mergeSpans', () => {
  it('merges overlaps to their union with the rule type winning', () => {
    expect(mergeSpans([s(0, 10, 'PERSON', 'ner', 0.9), s(5, 20, 'EMAIL', 'rule')])).toEqual([s(0, 20, 'EMAIL', 'rule')]);
  });
  it('dom beats ner, higher score breaks ties', () => {
    expect(mergeSpans([s(0, 5, 'PERSON', 'ner', 0.99), s(2, 8, 'ADDRESS', 'dom', 0.5)])[0]?.type).toBe('ADDRESS');
    expect(mergeSpans([s(0, 5, 'PERSON', 'ner', 0.6), s(2, 8, 'ADDRESS', 'ner', 0.8)])[0]?.type).toBe('ADDRESS');
  });
  it('keeps disjoint spans sorted', () => {
    expect(mergeSpans([s(10, 12, 'CVV', 'rule'), s(0, 3, 'PINCODE', 'rule')]).map((x) => x.start)).toEqual([0, 10]);
  });
  it('returns [] for []', () => {
    expect(mergeSpans([])).toEqual([]);
  });
});
