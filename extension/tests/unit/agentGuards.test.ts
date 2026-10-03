import { describe, it, expect } from 'vitest';
import {
  actionSignature,
  detectTripleStutter,
  detectOscillation,
  fnv1aHash,
  fingerprintDom,
  retryDelayMs,
  stableElementKey,
  isExamAnswerField,
  stripTrailingEnter,
  shouldBlockTypeAfterSubmission,
  submittedFieldKeyFromHistory,
  isSubmitButtonTarget,
  hasExecutedSubmitAction,
  isSingleSubmitRequested,
  detectLanguageConstraint,
  shouldBlockSingleAction,
} from '../../src/utils/agentGuards';

describe('actionSignature — id-churn normalization', () => {
  it('treats agent-14 and agent-31 with the same label as the same action', () => {
    const a = actionSignature(
      { action: 'click', target: 'agent-14', value: '' },
      { 'agent-14': 'Submit' },
    );
    const b = actionSignature(
      { action: 'click', target: 'agent-31', value: '' },
      { 'agent-31': 'Submit' },
    );
    expect(a).toBe(b);
  });

  it('distinguishes different labels on different ids', () => {
    const a = actionSignature(
      { action: 'click', target: 'agent-14', value: '' },
      { 'agent-14': 'Submit' },
    );
    const b = actionSignature(
      { action: 'click', target: 'agent-15', value: '' },
      { 'agent-15': 'Next question' },
    );
    expect(a).not.toBe(b);
  });

  it('includes long typed values only as a length bucket, not raw text', () => {
    const a = actionSignature({ action: 'type', target: 'answer_1', value: 'x'.repeat(500) });
    const b = actionSignature({ action: 'type', target: 'answer_1', value: 'y'.repeat(500) });
    expect(a).toBe(b);
    expect(a).not.toContain('x'.repeat(10));
  });
});

describe('detectTripleStutter + detectOscillation', () => {
  it('detects 3 identical signatures inside the last 6 actions', () => {
    const history = ['t:f1', 'c:x', 't:f1', 'c:y', 't:f1'];
    expect(detectTripleStutter(history, 't:f1')).toBe(true);
  });

  it('does not fire for only 2 repeats', () => {
    const history = ['c:x', 't:f1', 'c:y', 't:f1'];
    expect(detectTripleStutter(history, 't:f1')).toBe(false);
  });

  it('detects A<->B 2-period oscillation', () => {
    const history = ['click:A', 'back:', 'click:A'];
    expect(detectOscillation(history, 'back:')).toBe(true);
  });

  it('does not report oscillation for a fresh action', () => {
    const history = ['click:A', 'back:', 'click:A'];
    expect(detectOscillation(history, 'click:C')).toBe(false);
  });
});

describe('fnv1aHash + fingerprintDom', () => {
  it('is deterministic and distinguishes content', () => {
    expect(fnv1aHash('hello')).toBe(fnv1aHash('hello'));
    expect(fnv1aHash('hello')).not.toBe(fnv1aHash('world'));
  });

  it('ignores volatile agent ids, timestamps and counters', () => {
    const a = '[agent-14] <button>Submit</button> 12:00:01 submitted 3 items';
    const b = '[agent-31] <button>Submit</button> 12:04:57 submitted 7 items';
    expect(fingerprintDom(a)).toBe(fingerprintDom(b));
  });

  it('still detects real content changes', () => {
    const a = '[agent-14] <button>Submit</button>';
    const b = '[agent-14] <button>Next question</button>';
    expect(fingerprintDom(a)).not.toBe(fingerprintDom(b));
  });
});

describe('retryDelayMs', () => {
  it('backs off 1s / 2s / 4s and caps at 4s', () => {
    expect(retryDelayMs(1)).toBe(1000);
    expect(retryDelayMs(2)).toBe(2000);
    expect(retryDelayMs(3)).toBe(4000);
    expect(retryDelayMs(9)).toBe(4000);
  });
});

describe('stableElementKey', () => {
  it('is stable for the same element identity', () => {
    expect(stableElementKey('textarea', 'Answer 1', 'name=answer_1')).toBe(
      stableElementKey('textarea', 'Answer 1', 'name=answer_1'),
    );
  });

  it('differs across different fields', () => {
    expect(stableElementKey('textarea', 'Answer 1', 'name=answer_1')).not.toBe(
      stableElementKey('textarea', 'Answer 2', 'name=answer_2'),
    );
  });
});

describe('isExamAnswerField', () => {
  it('recognizes exam/quiz/answer field hints', () => {
    expect(isExamAnswerField({ name: 'answer_3' })).toBe(true);
    expect(isExamAnswerField({ id: 'question-1-response' })).toBe(true);
    expect(isExamAnswerField({ ariaLabel: 'Your answer' })).toBe(true);
    expect(isExamAnswerField({ placeholder: 'Write your essay here' })).toBe(true);
  });

  it('rejects search and navigation fields', () => {
    expect(isExamAnswerField({ placeholder: 'Search products' })).toBe(false);
    expect(isExamAnswerField({ type: 'search', name: 'q' })).toBe(false);
    expect(isExamAnswerField({ name: 'field-keywords' })).toBe(false);
  });
});

describe('stripTrailingEnter', () => {
  it('splits a trailing newline off the payload', () => {
    expect(stripTrailingEnter('hello\n')).toEqual({ text: 'hello', hadEnter: true });
    expect(stripTrailingEnter('hello')).toEqual({ text: 'hello', hadEnter: false });
  });
});

describe('shouldBlockTypeAfterSubmission — per-field rule', () => {
  const baseStats = { totalMilestonesCount: 1, completedMilestonesCount: 1 };

  it('blocks re-typing into the SAME field that was submitted', () => {
    const r = shouldBlockTypeAfterSubmission({
      mode: 'workflow',
      submittedFieldKey: 'agent-5',
      decision: { action: 'type', target: 'agent-5', value: 'more text' },
      step: 6,
      subStep: 4,
      stats: baseStats,
      targetDesc: 'type agent-5 more text',
    });
    expect(r.block).toBe(true);
  });

  it('ALLOWS typing into a DIFFERENT field (multi-field exam fix)', () => {
    const r = shouldBlockTypeAfterSubmission({
      mode: 'workflow',
      submittedFieldKey: 'agent-5',
      decision: { action: 'type', target: 'agent-9', value: 'answer two text here' },
      step: 6,
      subStep: 4,
      stats: baseStats,
      targetDesc: 'type agent-9 answer two',
    });
    expect(r.block).toBe(false);
  });

  it('stays conservative when the submitted field is unknown', () => {
    const r = shouldBlockTypeAfterSubmission({
      mode: 'workflow',
      submittedFieldKey: null,
      decision: { action: 'type', target: 'agent-9', value: 'answer two text here' },
      step: 6,
      subStep: 4,
      stats: baseStats,
      targetDesc: 'type agent-9 answer two',
    });
    expect(r.block).toBe(true);
  });

  it('never blocks in formfill mode', () => {
    const r = shouldBlockTypeAfterSubmission({
      mode: 'formfill',
      submittedFieldKey: 'agent-5',
      decision: { action: 'type', target: 'agent-5', value: 'continued answer' },
      step: 9,
      subStep: 4,
      stats: baseStats,
      targetDesc: 'type agent-5 continued',
    });
    expect(r.block).toBe(false);
  });

  it('still blocks re-opening the composer and duplicate submits', () => {
    const reopen = shouldBlockTypeAfterSubmission({
      mode: 'workflow',
      submittedFieldKey: 'agent-5',
      decision: { action: 'click', target: 'agent-29', value: '' },
      step: 6,
      subStep: 4,
      stats: baseStats,
      targetDesc: 'click agent-29 start a post',
    });
    expect(reopen.block).toBe(true);

    const dup = shouldBlockTypeAfterSubmission({
      mode: 'workflow',
      submittedFieldKey: null,
      decision: { action: 'click', target: 'agent-11', value: '' },
      step: 6,
      subStep: 4,
      stats: baseStats,
      targetDesc: 'click agent-11 post',
    });
    expect(dup.block).toBe(true);
  });

  it('does not block when a subsequent milestone is pending', () => {
    const r = shouldBlockTypeAfterSubmission({
      mode: 'workflow',
      submittedFieldKey: 'agent-5',
      decision: { action: 'type', target: 'agent-5', value: 'more text' },
      step: 6,
      subStep: 4,
      stats: {
        totalMilestonesCount: 3,
        completedMilestonesCount: 1,
        activeMilestone: 'Fill question 2',
      },
      targetDesc: 'type agent-5 more text',
    });
    expect(r.block).toBe(false);
  });
});

describe('submittedFieldKeyFromHistory', () => {
  it('returns the field typed into just before the submit click', () => {
    const history = [
      { action: 'click', target: 'Start a post' },
      { action: 'type', target: 'agent-5', value: 'essay text here with more words' },
      { action: 'click', target: 'agent-11 Post', value: '' },
    ];
    expect(submittedFieldKeyFromHistory(history)).toBe('agent-5');
  });

  it('returns null when nothing substantial was typed', () => {
    const history = [{ action: 'click', target: 'agent-11 Post', value: '' }];
    expect(submittedFieldKeyFromHistory(history)).toBeNull();
  });
});

describe('isSingleSubmitRequested & detectLanguageConstraint', () => {
  it('detects user request for single submit execution', () => {
    const prompt =
      'answer the question on screen only in python and run the code if all executed then click submit only once';
    expect(isSingleSubmitRequested(prompt)).toBe(true);
    expect(isSingleSubmitRequested('click submit once and verify')).toBe(true);
    expect(isSingleSubmitRequested('solve the problem and submit')).toBe(false);
  });

  it('detects language constraint from user prompt', () => {
    const prompt =
      'answer the question on screen only in python and run the code if all executed then click submit only once';
    expect(detectLanguageConstraint(prompt)).toBe('python');
    expect(detectLanguageConstraint('solve in python')).toBe('python');
    expect(detectLanguageConstraint('write only in cpp')).toBe('cpp');
    expect(detectLanguageConstraint('solve the palindrome problem')).toBeNull();
  });
});

describe('isSubmitButtonTarget & hasExecutedSubmitAction', () => {
  it('identifies submit-like buttons and rejects openers', () => {
    expect(isSubmitButtonTarget('submit code')).toBe(true);
    expect(isSubmitButtonTarget('submit solution')).toBe(true);
    expect(isSubmitButtonTarget('finish exam')).toBe(true);
    expect(isSubmitButtonTarget('start a post')).toBe(false);
    expect(isSubmitButtonTarget('compose tweet')).toBe(false);
  });

  it('checks if history contains prior submit execution', () => {
    const history1 = [
      { action: 'type', target: 'editor', value: 'def solve(): pass' },
      { action: 'click', target: 'Run Code' },
      { action: 'click', target: 'Submit Solution' },
    ];
    expect(hasExecutedSubmitAction(history1)).toBe(true);

    const history2 = [
      { action: 'type', target: 'editor', value: 'def solve(): pass' },
      { action: 'click', target: 'Run Code' },
    ];
    expect(hasExecutedSubmitAction(history2)).toBe(false);
  });
});

describe('shouldBlockSingleAction — strict single-action enforcement', () => {
  it('blocks duplicate submit when submitCount >= 1', () => {
    const verdict = shouldBlockSingleAction({
      action: 'click',
      targetDesc: 'button agent-22 submit code',
      submitCount: 1,
      forceSingleSubmit: true,
    });
    expect(verdict.block).toBe(true);
    expect(verdict.reason).toBe('duplicate-submit-strictly-forbidden');
  });

  it('allows the very first submit click (submitCount === 0)', () => {
    const verdict = shouldBlockSingleAction({
      action: 'click',
      targetDesc: 'button agent-22 submit solution',
      submitCount: 0,
      forceSingleSubmit: true,
    });
    expect(verdict.block).toBe(false);
  });

  it('allows non-submit actions even if submitCount >= 1', () => {
    const verdict = shouldBlockSingleAction({
      action: 'click',
      targetDesc: 'button agent-5 close modal',
      submitCount: 1,
      forceSingleSubmit: true,
    });
    expect(verdict.block).toBe(false);
  });
});
