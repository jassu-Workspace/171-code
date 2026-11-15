import { afterEach, describe, expect, it, vi } from 'vitest';
import { readHeap } from '../../src/metrics/metrics';

afterEach(() => vi.unstubAllGlobals());

describe('readHeap', () => {
  it('never waits on a precise measurement that does not resolve', async () => {
    vi.stubGlobal('crossOriginIsolated', true);
    const perf = Object.assign(Object.create(performance) as Performance, {
      measureUserAgentSpecificMemory: () => new Promise(() => undefined),
      memory: { usedJSHeapSize: 5_000_000 },
    });
    vi.stubGlobal('performance', perf);
    const t0 = Date.now();
    expect(await readHeap()).toBe(5_000_000);
    expect(Date.now() - t0).toBeLessThan(500);
  });
});
