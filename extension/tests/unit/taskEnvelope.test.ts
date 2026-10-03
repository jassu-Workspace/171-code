import { describe, it, expect, vi } from 'vitest';

vi.mock('wxt/browser', () => ({
  browser: {
    runtime: {
      getURL: (path: string) => `chrome-extension://mock-id${path}`,
    },
    tabs: {},
    scripting: {},
  },
}));

// background/index.ts ends with `export default defineBackground(...)` (a WXT
// build-time global). Stub it so the module evaluates in vitest.
(globalThis as unknown as Record<string, unknown>).defineBackground = (fn: unknown) => fn;

const bg = await import('../../src/entrypoints/background/index');
const { buildTaskEnvelope, detectTaskMode } = bg;

describe('buildTaskEnvelope — plain-English upscaling (deterministic, zero-cost)', () => {
  it('extracts quoted entities, budgets, and ratings from a shopping task', () => {
    const env = buildTaskEnvelope('Find "Puma running shoes" under ₹2,500 with rating > 4.2 on Amazon');
    expect(env.entities).toContain('Puma running shoes');
    expect(env.budgets.length).toBeGreaterThan(0);
    expect(env.ratings.length).toBeGreaterThan(0);
    expect(env.mode).toBe('shopping');
    expect(env.raw).toContain('Puma');
  });

  it('carries the pre-resolved destination URL through', () => {
    const env = buildTaskEnvelope('solve palindrome on leetcode', 'https://leetcode.com');
    expect(env.targetUrl).toBe('https://leetcode.com');
    expect(env.mode).toBe('coding');
  });

  it('returns empty arrays (never throws) for a bare one-liner', () => {
    const env = buildTaskEnvelope('do the thing');
    expect(env.entities).toEqual([]);
    expect(env.budgets).toEqual([]);
    expect(env.ratings).toEqual([]);
    expect(env.urls).toEqual([]);
    expect(env.targetUrl).toBeNull();
  });

  it('captures explicit urls', () => {
    const env = buildTaskEnvelope('go to https://bhuvan.nrsc.gov.in and explore');
    expect(env.urls.length).toBeGreaterThan(0);
  });
});

describe('detectTaskMode — coding route', () => {
  it('routes palindrome/leetcode tasks to coding (not workflow)', () => {
    expect(detectTaskMode('open the mock test page and answer the palindrome question in python')).toBe('coding');
    expect(detectTaskMode('solve two sum on leetcode')).toBe('coding');
    expect(detectTaskMode('run code and submit solution')).toBe('coding');
  });

  it('keeps generic form submission in workflow', () => {
    expect(detectTaskMode('fill and submit the contact form')).toBe('workflow');
  });

  it('keeps shopping and info intact', () => {
    expect(detectTaskMode('Find best Puma shoes under 2.5k with rating > 4.2 on amazon')).toBe('shopping');
    expect(detectTaskMode('go to sih portal and find problem statements related to satellite imagery')).toBe('info');
  });
});
