import type { Box } from '../shared/geometry';
import { roundUp, toCHW, type Source } from './image';
import type { ScoredBox } from './nms';
import { ort, run } from './runtime';

const LONG_MAX = 960;
const MAX_UPSCALE = 2;
const BIN_THR = 0.3;
const BOX_THR = 0.6;
const UNCLIP = 1.5;
const MIN_AREA = 16;
const MAX_CANDIDATES = 1000;

/**
 * DB post-processing: binarize, 4-connected components, mean-prob filter, unclip.
 * shortcut: axis-aligned boxes only, rotated text is rare in UIs; upgrade to min-area rect if eval shows rotated misses.
 */
export function dbBoxes(prob: Float32Array, w: number, h: number): ScoredBox[] {
  const label = new Int32Array(w * h).fill(-1);
  const stack: number[] = [];
  const out: ScoredBox[] = [];
  let next = 0;
  for (let start = 0; start < w * h && out.length < MAX_CANDIDATES; start++) {
    if (label[start] !== -1 || prob[start]! <= BIN_THR) continue;
    const id = next++;
    label[start] = id;
    stack.push(start);
    let minX = w, minY = h, maxX = 0, maxY = 0, sum = 0, count = 0;
    while (stack.length > 0) {
      const p = stack.pop()!;
      const x = p % w;
      const y = (p - x) / w;
      sum += prob[p]!;
      count++;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      const nbrs = [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1];
      for (const q of nbrs) {
        if (q >= 0 && label[q] === -1 && prob[q]! > BIN_THR) {
          label[q] = id;
          stack.push(q);
        }
      }
    }
    const bw = maxX - minX + 1;
    const bh = maxY - minY + 1;
    const score = sum / count;
    if (count < MIN_AREA || score < BOX_THR) continue;
    const d = (bw * bh * UNCLIP) / (2 * (bw + bh));
    out.push({ x: minX - d, y: minY - d, w: bw + 2 * d, h: bh + 2 * d, score });
  }
  return out;
}

/** Text-line boxes (image px) inside `region`. */
export async function detectText(session: ort.InferenceSession, img: Source, region: Box): Promise<ScoredBox[]> {
  const long = Math.max(region.w, region.h);
  const k = Math.min(LONG_MAX / long, MAX_UPSCALE);
  const W = roundUp(region.w * k, 32);
  const H = roundUp(region.h * k, 32);
  const data = toCHW(img, W, H, { order: 'BGR', scale: 1 / 255, mean: [0.485, 0.456, 0.406], std: [0.229, 0.224, 0.225] }, region);
  const out = await run(session, { [session.inputNames[0]!]: new ort.Tensor('float32', data, [1, 3, H, W]) });
  const prob = out[session.outputNames[0]!]!.data as Float32Array;
  const sx = region.w / W;
  const sy = region.h / H;
  return dbBoxes(prob, W, H).map((b) => {
    const x = Math.max(0, b.x);
    const y = Math.max(0, b.y);
    return {
      x: region.x + x * sx,
      y: region.y + y * sy,
      w: (Math.min(W, b.x + b.w) - x) * sx,
      h: (Math.min(H, b.y + b.h) - y) * sy,
      score: b.score,
    };
  });
}
