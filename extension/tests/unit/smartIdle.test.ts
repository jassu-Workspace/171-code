import { describe, it, expect } from 'vitest';
import { waitForPageIdle, hasActiveLoadingIndicator, waitForAnimationsSettled } from '../../src/utils/smartIdle';

describe('smartIdle — Dynamic Page Settling and Synchronization Engine', () => {
  it('detects active loading indicators on a mock document', () => {
    const emptyDoc: any = {
      querySelectorAll: () => [],
    };
    expect(hasActiveLoadingIndicator(emptyDoc)).toBe(false);

    const spinnerEl: any = {
      tagName: 'DIV',
      className: 'spinner',
    };
    const loadingDoc: any = {
      querySelectorAll: () => [spinnerEl],
    };
    expect(hasActiveLoadingIndicator(loadingDoc)).toBe(true);
  });

  it('settles quickly in non-browser / static environment', async () => {
    const start = Date.now();
    const result = await waitForPageIdle({ quietWindowMs: 50, maxTimeoutMs: 200 });
    const elapsed = Date.now() - start;

    expect(result.settled).toBe(true);
    expect(elapsed).toBeLessThan(300);
  });

  it('handles animation settling gracefully', async () => {
    // 1. Doc without getAnimations returns true immediately
    const noAnimDoc: any = {};
    const res1 = await waitForAnimationsSettled(noAnimDoc, 100);
    expect(res1).toBe(true);

    // 2. Doc with running finite animations waits for finish
    let finishedTriggered = false;
    const mockAnim: any = {
      playState: 'running',
      effect: {
        getTiming: () => ({ iterations: 1, duration: 50 }),
      },
      finished: new Promise((resolve) => {
        setTimeout(() => {
          finishedTriggered = true;
          resolve(true);
        }, 30);
      }),
    };
    const animDoc: any = {
      getAnimations: () => [mockAnim],
    };
    const res2 = await waitForAnimationsSettled(animDoc, 150);
    expect(res2).toBe(true);
    expect(finishedTriggered).toBe(true);

    // 3. Doc with infinite animations ignores them so it does not hang
    const infiniteAnim: any = {
      playState: 'running',
      effect: {
        getTiming: () => ({ iterations: Infinity, duration: 1000 }),
      },
      finished: new Promise(() => {}),
    };
    const infDoc: any = {
      getAnimations: () => [infiniteAnim],
    };
    const res3 = await waitForAnimationsSettled(infDoc, 100);
    expect(res3).toBe(true);
  });
});

