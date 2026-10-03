import { test, describe, before } from 'node:test';
import assert from 'node:assert/strict';

// The server entry validates env + boots HTTP on import — neutralize both BEFORE
// importing it: NODE_ENV=test skips serve(), the vision self-test, and env exits.
process.env.NODE_ENV = 'test';
process.env.SECRET_PASSWORD = process.env.SECRET_PASSWORD || 'test-secret';
process.env.GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'test-key';

let formFill: typeof import('../src/formFill.ts');
let index: typeof import('../src/index.ts');

before(async () => {
  formFill = await import('../src/formFill.ts');
  index = await import('../src/index.ts');
});

describe('detectFormFillTask — exam / quiz / assignment routing', () => {
  test('routes a university exam writing task to form-fill', () => {
    assert.equal(
      formFill.detectFormFillTask('Answer all 5 questions in the university exam portal and submit the paper'),
      true
    );
  });

  test('routes quiz and assignment tasks to form-fill', () => {
    assert.equal(formFill.detectFormFillTask('Complete the maths quiz: fill every answer box'), true);
    assert.equal(formFill.detectFormFillTask('Write the assignment answers into the response fields'), true);
  });

  test('does NOT steal plain contact-form workflows', () => {
    assert.equal(formFill.detectFormFillTask('fill and submit the contact form'), false);
  });

  test('does NOT steal coding assessments', () => {
    assert.equal(formFill.detectFormFillTask('solve two sum on leetcode'), false);
  });

  test('does NOT steal shopping or social posts', () => {
    assert.equal(
      formFill.detectFormFillTask('Find Puma running shoes under ₹2,500 on Amazon'),
      false
    );
    assert.equal(formFill.detectFormFillTask('Post a Diwali greeting on LinkedIn'), false);
  });
});

describe('classifyTaskDomain — FORM_FILL integration', () => {
  test('classifies an exam writing task as FORM_FILL', () => {
    assert.equal(
      index.classifyTaskDomain('Answer all 5 questions in the university exam portal and submit'),
      'FORM_FILL'
    );
  });

  test('keeps generic form submission in WORKFLOW_ACTION', () => {
    assert.equal(index.classifyTaskDomain('fill and submit the contact form'), 'WORKFLOW_ACTION');
  });

  test('keeps coding, shopping and ISRO routing intact', () => {
    assert.equal(index.classifyTaskDomain('solve two sum on leetcode'), 'CODING_ASSESSMENT');
    assert.equal(
      index.classifyTaskDomain('Find Puma running shoes under ₹2,500 on Amazon'),
      'SHOPPING_COMPARISON'
    );
    assert.equal(
      index.classifyTaskDomain('Open ISRO Bhuvan and check Flood Hazard thematic services'),
      'ISRO_ENTERPRISE_OPERATIONS'
    );
  });
});

describe('generateDomainPrompt — FORM_FILL', () => {
  test('emits a multi-field prompt that forbids premature done', () => {
    const prompt = index.generateDomainPrompt('FORM_FILL');
    assert.match(prompt, /FORM_FILL/);
    assert.match(prompt, /multi-field/i);
    assert.match(prompt, /do not/i);
  });
});

describe('checkFormFillEvidence — per-field done gate', () => {
  test('rejects done while required fields are still empty', () => {
    const verdict = formFill.checkFormFillEvidence(
      { action: 'done', summary: 'finished' },
      '[agent-1] <textarea name="answer_1">value="typed answer one"</textarea>\n[agent-2] <textarea name="answer_2">(empty input)</textarea>',
      {},
      [
        { action: 'type', target: 'agent-1', value: 'typed answer one' },
      ],
      5
    );
    assert.equal(verdict.ok, false);
    assert.match(verdict.missing, /answer_2|empty|field/i);
  });

  test('accepts done when every field is filled and submit was clicked', () => {
    const verdict = formFill.checkFormFillEvidence(
      { action: 'done', summary: 'all questions answered and submitted' },
      '[agent-1] <textarea name="answer_1">value="typed answer one"</textarea>\n[agent-2] <textarea name="answer_2">value="typed answer two"</textarea>',
      {},
      [
        { action: 'type', target: 'agent-1', value: 'typed answer one' },
        { action: 'type', target: 'agent-2', value: 'typed answer two' },
        { action: 'click', target: 'agent-9 Submit', value: '' },
      ],
      6
    );
    assert.equal(verdict.ok, true);
  });

  test('accepts explicit allFieldsFilled scratchpad evidence', () => {
    const verdict = formFill.checkFormFillEvidence(
      { action: 'done', summary: 'done' },
      'some dom',
      { formFill: { allFieldsFilled: true, submitted: true } },
      [],
      8
    );
    assert.equal(verdict.ok, true);
  });

  test('checkDoneEvidence delegates formfill mode to the per-field gate', () => {
    const verdict = index.checkDoneEvidence(
      'formfill',
      { action: 'done', summary: 'done' },
      '[agent-1] <textarea name="answer_1">(empty input)</textarea>',
      {},
      [],
      3
    );
    assert.equal(verdict.ok, false);
  });
});

describe('submittedFieldKeyFromHistory (server)', () => {
  test('returns the field typed into just before the submit click', () => {
    assert.equal(
      formFill.submittedFieldKeyFromHistory([
        { action: 'type', target: 'agent-5', value: 'essay text here with more words' },
        { action: 'click', target: 'agent-11 Post', value: '' },
      ]),
      'agent-5'
    );
  });

  test('returns null when nothing substantial was typed', () => {
    assert.equal(
      formFill.submittedFieldKeyFromHistory([
        { action: 'click', target: 'agent-11 Post', value: '' },
      ]),
      null
    );
  });
});
