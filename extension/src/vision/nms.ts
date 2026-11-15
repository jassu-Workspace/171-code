import { iou, type Box } from '../shared/geometry';

export type ScoredBox = Box & { score: number };

/** Greedy non-maximum suppression, highest score first. */
export function nms(boxes: readonly ScoredBox[], iouThr: number, topK: number): ScoredBox[] {
  const sorted = [...boxes].sort((a, b) => b.score - a.score);
  const kept: ScoredBox[] = [];
  for (const b of sorted) {
    if (kept.length >= topK) break;
    if (kept.every((k) => iou(k, b) <= iouThr)) kept.push(b);
  }
  return kept;
}
