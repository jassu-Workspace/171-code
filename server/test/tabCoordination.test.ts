import { test, describe, before } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
process.env.SECRET_PASSWORD = process.env.SECRET_PASSWORD || 'test-secret';
process.env.GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'test-key';

let mod: typeof import('../src/index.ts');

before(async () => {
  mod = await import('../src/index.ts');
});

describe('Multi-Tab Coordination & Perception Latency Rules', () => {
  test('pruneCodingDom caps output at or under 2000 chars for latency optimization', () => {
    // Generate a synthetic DOM with 10,000 characters
    const syntheticLines: string[] = [];
    for (let i = 0; i < 200; i++) {
      syntheticLines.push(
        `<div data-agent-id="agent-${i}" class="monaco-editor-line">` +
        `Line ${i}: def solve_problem_${i}(nums): return sum(nums) + ${i}` +
        `</div>`
      );
    }
    const rawDom = syntheticLines.join('\n');
    assert.ok(rawDom.length > 8000, `Expected rawDom to be large, got ${rawDom.length}`);

    const pruned = mod.pruneCodingDom(rawDom);
    assert.ok(pruned.length <= 2000, `Expected pruned DOM <= 2000 chars, got ${pruned.length}`);
    assert.ok(pruned.includes('data-agent-id'), 'Expected pruned DOM to retain agent IDs');
    assert.ok(pruned.includes('monaco'), 'Expected pruned DOM to retain editor tokens');
  });

  test('generateDomainPrompt includes multi-tab and popup coordination rules', () => {
    const prompt = mod.generateDomainPrompt('CODING_ASSESSMENT');
    assert.ok(prompt.includes('switch_tab'), 'Expected CODING_ASSESSMENT prompt to include switch_tab action');
    assert.ok(prompt.includes('minimize perception latency'), 'Expected prompt to enforce concise code for low latency');
  });

  test('generateDomainPrompt includes switch_tab in other domains', () => {
    const isroPrompt = mod.generateDomainPrompt('ISRO_ENTERPRISE_OPERATIONS');
    assert.ok(isroPrompt.includes('MULTI-TAB & POPUP COORDINATION'), 'Expected ISRO prompt to include multi-tab rules');
    assert.ok(isroPrompt.includes('switch_tab'), 'Expected ISRO prompt to mention switch_tab action');
    assert.ok(isroPrompt.includes('new_tab'), 'Expected ISRO prompt to mention new_tab action');
    assert.ok(isroPrompt.includes('close_tab'), 'Expected ISRO prompt to mention close_tab action');
  });
});
