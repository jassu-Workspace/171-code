import type { Box } from '../shared/geometry';
import { roundUp, toCHW, type Source } from './image';
import { ort, run } from './runtime';

const H = 48;
const MAX_W = 960;
const BUCKET = 32;

/** Greedy CTC decode of one [T, C] row block. Index 0 is blank; index dict.length+1 (if present) is space. */
export function ctcDecode(data: Float32Array, t: number, c: number, dict: readonly string[]): { text: string; score: number } {
  let prev = -1;
  let text = '';
  let sum = 0;
  let n = 0;
  for (let i = 0; i < t; i++) {
    let arg = 0;
    let max = -Infinity;
    for (let k = 0; k < c; k++) {
      const v = data[i * c + k]!;
      if (v > max) [max, arg] = [v, k];
    }
    if (arg !== 0 && arg !== prev) {
      text += arg <= dict.length ? dict[arg - 1]! : ' ';
      sum += max;
      n++;
    }
    prev = arg;
  }
  return { text: text.trim(), score: n > 0 ? Math.min(1, sum / n) : 0 };
}

/** Recognize each box; boxes with equal bucketed width run as one batch. */
export async function recognize(
  session: ort.InferenceSession,
  dict: readonly string[],
  img: Source,
  boxes: readonly Box[],
): Promise<{ text: string; score: number }[]> {
  const results = new Array<{ text: string; score: number }>(boxes.length);
  const buckets = new Map<number, { i: number; drawW: number }[]>();
  boxes.forEach((b, i) => {
    const drawW = Math.max(8, Math.min(MAX_W, Math.round((b.w * H) / Math.max(1, b.h))));
    const W = roundUp(drawW, BUCKET);
    buckets.set(W, [...(buckets.get(W) ?? []), { i, drawW }]);
  });
  for (const [W, items] of buckets) {
    const plane = 3 * H * W;
    const batch = new Float32Array(items.length * plane);
    items.forEach(({ i, drawW }, j) => {
      const t = toCHW(img, W, H, { order: 'BGR', scale: 1 / 255, mean: [0.5, 0.5, 0.5], std: [0.5, 0.5, 0.5], drawW }, boxes[i]);
      batch.set(t, j * plane);
    });
    const out = await run(session, { [session.inputNames[0]!]: new ort.Tensor('float32', batch, [items.length, 3, H, W]) });
    const logits = out[session.outputNames[0]!]!;
    const [, T, C] = logits.dims as [number, number, number];
    const data = logits.data as Float32Array;
    items.forEach(({ i }, j) => {
      results[i] = ctcDecode(data.subarray(j * T * C, (j + 1) * T * C), T, C, dict);
    });
  }
  return results;
}
