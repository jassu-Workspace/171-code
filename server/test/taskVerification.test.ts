import { test, describe, before } from 'node:test';
import assert from 'node:assert/strict';

// The server entry validates env + boots HTTP on import — neutralize both BEFORE
// importing it: NODE_ENV=test skips serve(), the vision self-test, and env exits.
process.env.NODE_ENV = 'test';
process.env.SECRET_PASSWORD = process.env.SECRET_PASSWORD || 'test-secret';
process.env.GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'test-key';

let mod: typeof import('../src/index.ts');

before(async () => {
  mod = await import('../src/index.ts');
});

describe('classifyTaskDomain — coding assessments', () => {
  test('routes a plain-English palindrome task to CODING_ASSESSMENT', () => {
    assert.equal(
      mod.classifyTaskDomain('open the mock test page and answer the palindrome question in python'),
      'CODING_ASSESSMENT'
    );
  });

  test('routes platform-named tasks to CODING_ASSESSMENT', () => {
    assert.equal(mod.classifyTaskDomain('solve two sum on leetcode'), 'CODING_ASSESSMENT');
    assert.equal(mod.classifyTaskDomain('complete the hackerrank coding test'), 'CODING_ASSESSMENT');
  });

  test('routes coding DOM signals to CODING_ASSESSMENT even for vague tasks', () => {
    assert.equal(
      mod.classifyTaskDomain('do this task', '... <div class="monaco-editor"> ... run code ... testcase ...'),
      'CODING_ASSESSMENT'
    );
  });

  test('keeps generic form submission in WORKFLOW_ACTION (no coding keywords)', () => {
    assert.equal(mod.classifyTaskDomain('fill and submit the contact form'), 'WORKFLOW_ACTION');
  });

  test('keeps existing domains intact', () => {
    assert.equal(
      mod.classifyTaskDomain('Find Puma running shoes under ₹2,500 on Amazon'),
      'SHOPPING_COMPARISON'
    );
    assert.equal(
      mod.classifyTaskDomain('Open ISRO Bhuvan and check Flood Hazard thematic services'),
      'ISRO_ENTERPRISE_OPERATIONS'
    );
    // NOTE: 'launch' is a Pillar-1 ISRO keyword by design (ISRO checked first),
    // so the workflow example deliberately avoids it.
    assert.equal(
      mod.classifyTaskDomain('Post a Diwali greeting on LinkedIn'),
      'WORKFLOW_ACTION'
    );
  });
});

describe('generateDomainPrompt — CODING_ASSESSMENT', () => {
  test('enforces the read → write → run → verify → submit loop with a fix budget', () => {
    const prompt = mod.generateDomainPrompt('CODING_ASSESSMENT');
    assert.match(prompt, /READ FIRST/i);
    assert.match(prompt, /RUN/i);
    assert.match(prompt, /max 3/i);
    assert.match(prompt, /SUBMIT ONLY ON GREEN/i);
    assert.match(prompt, /codeAttempts/);
  });
});

describe('buildDeterministicBrief — prompt upscaling fallback', () => {
  test('structures goal, entities, budgets, and success criteria', () => {
    const brief = mod.buildDeterministicBrief(
      'Find Puma shoes under ₹2,500',
      'SHOPPING_COMPARISON',
      { raw: 'Find Puma shoes under ₹2,500', entities: ['Puma shoes'], budgets: ['under ₹2,500'] }
    );
    assert.match(brief, /Goal: Find Puma shoes/);
    assert.match(brief, /Entities: Puma shoes/);
    assert.match(brief, /Budgets: under ₹2,500/);
    assert.match(brief, /Success criteria:/);
    assert.match(brief, /Done evidence:/);
  });

  test('never returns empty even with no envelope', () => {
    const brief = mod.buildDeterministicBrief('do stuff', 'INFORMATION_EXTRACTION', null);
    assert.ok(brief.length > 50);
  });
});

describe('checkDoneEvidence — strict universal verification', () => {
  test('coding: rejects blind done with no verdict', () => {
    const r = mod.checkDoneEvidence(
      'coding',
      { action: 'done', thought: 'solved it', summary: 'done' },
      'problem statement palindrome ...',
      {},
      [],
      3
    );
    assert.equal(r.ok, false);
    assert.match(r.missing, /Run verdict/i);
  });

  test('coding: accepts submitted + accepted verdict', () => {
    const r = mod.checkDoneEvidence(
      'coding',
      { action: 'done', summary: 'Accepted, runtime 60ms' },
      '... Accepted runtime: 60 ms ...',
      { submitted: true, lastVerdict: 'Accepted' },
      [{ action: 'click', target: 'submit button', value: '' }],
      6
    );
    assert.equal(r.ok, true);
  });

  test('coding: allows honest stop after 3 failed runs (never submit failing code)', () => {
    const r = mod.checkDoneEvidence(
      'coding',
      { action: 'done', summary: 'Wrong Answer on case 3' },
      '... Wrong Answer ...',
      { codeAttempts: 3, lastVerdict: 'Wrong Answer' },
      [],
      9
    );
    assert.equal(r.ok, true);
  });

  test('workflow: accepts typed + submitted + confirmation toast', () => {
    const r = mod.checkDoneEvidence(
      'workflow',
      { action: 'done', summary: 'posted' },
      '... Post successful ... view post ...',
      {},
      [
        { action: 'type', target: 'editor', value: 'hello world this is a long post body' },
        { action: 'click', target: 'post button', value: '' },
      ],
      4
    );
    assert.equal(r.ok, true);
  });

  test('workflow: rejects done with no submission evidence', () => {
    const r = mod.checkDoneEvidence('workflow', { action: 'done', summary: 'done' }, 'feed page', {}, [], 2);
    assert.equal(r.ok, false);
  });

  test('shopping: accepts a matched product with price', () => {
    const r = mod.checkDoneEvidence(
      'shopping',
      { action: 'done', summary: 'matched' },
      'catalog ...',
      { verificationGate: { matchedTitle: 'Puma Shoes', matchedPrice: '₹2,199', satisfied: true } },
      [],
      8
    );
    assert.equal(r.ok, true);
  });

  test('shopping: rejects done with zero evaluated candidates early', () => {
    const r = mod.checkDoneEvidence('shopping', { action: 'done', summary: 'done' }, 'catalog', {}, [], 5);
    assert.equal(r.ok, false);
  });

  test('info: accepts extracted findings, rejects empty claims', () => {
    assert.equal(
      mod.checkDoneEvidence('info', { action: 'done', summary: 'x' }, 'page', { extractedItems: [{ a: 1 }] }, [], 3).ok,
      true
    );
    assert.equal(
      mod.checkDoneEvidence('info', { action: 'done', summary: 'done' }, 'page', {}, [], 3).ok,
      false
    );
  });
});

describe('verifyTaskCompletionWithVlm — Dynamic Task Completion Gate', () => {
  test('evaluates completion and returns structured report on completed evidence', async () => {
    const report = await mod.verifyTaskCompletionWithVlm({
      task: 'Submit feedback form',
      taskMode: 'workflow',
      actionHistory: [
        { action: 'type', target: 'feedback text', value: 'Great service and response time.' },
        { action: 'click', target: 'submit button', value: '' },
      ],
      maskedDom: '<div>Thank you! Your feedback has been submitted successfully. Confirmation #FB-1092</div>',
      scratchpad: {},
      step: 5,
      maxSteps: 40,
    });

    assert.ok(typeof report.isCompleted === 'boolean');
    assert.ok(typeof report.completionPercentage === 'number');
    assert.ok(report.completionPercentage >= 0 && report.completionPercentage <= 100);
    assert.ok(typeof report.evidence === 'string');
    assert.ok(typeof report.canConclude === 'boolean');
  });

  test('evaluates incomplete task and flags missing requirements', async () => {
    const report = await mod.verifyTaskCompletionWithVlm({
      task: 'Book hotel room in Mumbai',
      taskMode: 'workflow',
      actionHistory: [
        { action: 'type', target: 'search box', value: 'Mumbai' },
        { action: 'click', target: 'search button', value: '' },
      ],
      maskedDom: '<div>Showing 45 hotels in Mumbai. Select check-in date and room type to proceed.</div>',
      scratchpad: {},
      step: 3,
      maxSteps: 40,
    });

    assert.ok(typeof report.isCompleted === 'boolean');
    assert.ok(typeof report.needsContinuation === 'boolean');
    assert.ok(typeof report.missingRequirements === 'string');
    // If incomplete, canConclude should be false or completionPercentage < 100
    if (!report.isCompleted) {
      assert.equal(report.canConclude, false);
      assert.equal(report.needsContinuation, true);
    }
  });
});

