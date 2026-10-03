import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_MODEL,
  dedupe,
  describeModel,
  normalizeModelId,
  resolveModelCandidates,
  splitList,
} from '../src/modelConfig.ts';

describe('splitList', () => {
  test('trims, drops blanks, and tolerates undefined', () => {
    assert.deepEqual(splitList('a, b ,,c '), ['a', 'b', 'c']);
    assert.deepEqual(splitList(''), []);
    assert.deepEqual(splitList(undefined), []);
  });
});

describe('dedupe', () => {
  test('keeps first occurrence order', () => {
    assert.deepEqual(dedupe(['a', 'b', 'a', 'c', 'b']), ['a', 'b', 'c']);
  });
});

describe('normalizeModelId', () => {
  test('maps ag/gemini-3.8-flash(minimal) to ag/gemini-3.8-flash-low', () => {
    assert.equal(normalizeModelId('ag/gemini-3.8-flash(minimal)'), 'ag/gemini-3.8-flash-low');
    assert.equal(normalizeModelId('ag/gemini-3.8-flash-minimal'), 'ag/gemini-3.8-flash-low');
    assert.equal(normalizeModelId('gemini-3.8-flash(minimal)'), 'ag/gemini-3.8-flash-low');
  });

  test('leaves unknown or standard models unchanged', () => {
    assert.equal(normalizeModelId('ag/gemini-3.8-flash'), 'ag/gemini-3.8-flash');
    assert.equal(normalizeModelId('ag/gemini-3.8-flash-low'), 'ag/gemini-3.8-flash-low');
  });
});

describe('describeModel', () => {
  test('prefers MODEL_NAME', () => {
    assert.equal(describeModel({ MODEL_NAME: ' ps/laguna-s-2.1 ' }), 'ps/laguna-s-2.1');
  });

  test('falls back to the verified default when unset or blank', () => {
    assert.equal(describeModel({}), DEFAULT_MODEL);
    assert.equal(describeModel({ MODEL_NAME: '   ' }), DEFAULT_MODEL);
  });
});

describe('resolveModelCandidates', () => {
  test('puts the primary model first, then fallbacks in order', () => {
    const candidates = resolveModelCandidates({
      MODEL_NAME: 'ps/laguna-s-2.1',
      MODEL_FALLBACKS: 'claude-all-mix, ag/gemini-3.7-flash-high',
    });
    assert.deepEqual(candidates, [
      'ps/laguna-s-2.1',
      'claude-all-mix',
      'ag/gemini-3.7-flash-high',
    ]);
  });

  test('expands ag/gemini-3.8-flash(minimal) with verified minimal tier fallback', () => {
    const candidates = resolveModelCandidates({
      MODEL_NAME: 'ag/gemini-3.8-flash',
      MODEL_FALLBACKS: 'ag/gemini-3.8-flash(minimal), ag/gemini-3.8-flash-low',
    });
    assert.deepEqual(candidates, [
      'ag/gemini-3.8-flash',
      'ag/gemini-3.8-flash(minimal)',
      'ag/gemini-3.8-flash-low',
    ]);
  });

  test('never tries the same model twice', () => {
    const candidates = resolveModelCandidates({
      MODEL_NAME: 'a',
      MODEL_FALLBACKS: 'b,a,c,b',
    });
    assert.deepEqual(candidates, ['a', 'b', 'c']);
  });

  test('yields the default when nothing is configured', () => {
    assert.deepEqual(resolveModelCandidates({}), [DEFAULT_MODEL]);
  });
});
