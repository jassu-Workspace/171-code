import type { Ep } from '../vision/runtime';

export type StepMetrics = { marks: Record<string, number>; totalMs: number; heapBytes?: number; modelBytes: number; ep: Record<string, Ep> };

/** Wall-clock phases of one agent step. `mark(name)` records ms since the previous mark. */
export class StepTimer {
  private readonly start: number;
  private last: number;
  private readonly marks: Record<string, number> = {};

  constructor(private readonly now: () => number = () => performance.now()) {
    this.start = now();
    this.last = this.start;
  }

  mark(name: string): void {
    const t = this.now();
    this.marks[name] = (this.marks[name] ?? 0) + (t - this.last);
    this.last = t;
  }

  async done(modelBytes: number, ep: Record<string, Ep>): Promise<StepMetrics> {
    const m: StepMetrics = { marks: { ...this.marks }, totalMs: this.now() - this.start, modelBytes, ep };
    const heap = await readHeap();
    if (heap !== undefined) m.heapBytes = heap;
    return m;
  }
}

const PRECISE_TIMEOUT_MS = 100;

type MemoryApi = { measureUserAgentSpecificMemory?: () => Promise<{ bytes: number }>; memory?: { usedJSHeapSize: number } };

/** Best available heap reading: the precise API needs cross-origin isolation; else Chrome's legacy counter. */
export async function readHeap(): Promise<number | undefined> {
  const p = performance as Performance & MemoryApi;
  try {
    // The precise API may wait for the next GC (seconds, or never in a background page): bound it.
    if (globalThis.crossOriginIsolated && p.measureUserAgentSpecificMemory) {
      const precise = await Promise.race([
        p.measureUserAgentSpecificMemory().then((m) => m.bytes),
        new Promise<undefined>((r) => setTimeout(() => r(undefined), PRECISE_TIMEOUT_MS)),
      ]);
      if (precise !== undefined) return precise;
    }
  } catch {
    // fall through to the legacy counter
  }
  return p.memory?.usedJSHeapSize;
}
