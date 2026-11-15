import type { PiiSpan } from './patterns';

const RANK: Record<PiiSpan['source'], number> = { rule: 3, dom: 2, ner: 1 };
const better = (a: PiiSpan, b: PiiSpan): PiiSpan =>
  RANK[a.source] !== RANK[b.source] ? (RANK[a.source] > RANK[b.source] ? a : b) : a.score >= b.score ? a : b;

/** Union overlapping spans; the merged span takes type/source/score of the best contributor. */
export function mergeSpans(spans: readonly PiiSpan[]): PiiSpan[] {
  const sorted = [...spans].sort((a, b) => a.start - b.start || b.end - a.end);
  const out: PiiSpan[] = [];
  let cur: PiiSpan | undefined;
  let best: PiiSpan | undefined;
  for (const s of sorted) {
    if (cur && best && s.start < cur.end) {
      cur = { ...cur, end: Math.max(cur.end, s.end) };
      best = better(best, s);
      continue;
    }
    if (cur && best) out.push({ ...best, start: cur.start, end: cur.end });
    cur = s;
    best = s;
  }
  if (cur && best) out.push({ ...best, start: cur.start, end: cur.end });
  return out;
}
