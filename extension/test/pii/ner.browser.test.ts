import { beforeAll, describe, expect, it } from 'vitest';
import { NerModel } from '../../src/pii/ner';
import { configureOrt } from '../../src/vision/runtime';
import { MODEL_BASE, ORT_BASE } from '../helpers/urls';

let ner: NerModel;
beforeAll(async () => {
  configureOrt(ORT_BASE);
  ner = await NerModel.load(MODEL_BASE);
});

describe('NerModel', () => {
  it('tags a person name with exact offsets', async () => {
    const text = 'My name is Priya Sharma and I live in Pune.';
    const spans = await ner.tag(text);
    const person = spans.find((s) => s.type === 'PERSON');
    expect(person).toBeDefined();
    expect(text.slice(person!.start, person!.end)).toContain('Priya Sharma');
    expect(spans.every((s) => s.source === 'ner' && s.score > 0 && s.score <= 1)).toBe(true);
  });

  it('returns spans from the last chunk of a long input', async () => {
    const filler = Array.from({ length: 2000 }, (_, i) => `word${i % 50}`).join(' ');
    const text = `${filler} Contact Rahul Verma for details.`;
    const spans = await ner.tag(text);
    const last = spans.find((s) => text.slice(s.start, s.end).includes('Rahul'));
    expect(last?.type).toBe('PERSON');
  });

  it('returns [] for empty text', async () => {
    expect(await ner.tag('   ')).toEqual([]);
  });
});
