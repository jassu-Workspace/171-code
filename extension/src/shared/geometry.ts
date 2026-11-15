export type Box = { x: number; y: number; w: number; h: number };
export type Size = { w: number; h: number };

/** CSS px → image px. Floors the origin and ceils the far edge so coverage never shrinks. */
export function cssToImage(b: Box, dpr: number, scale: number): Box {
  const k = dpr * scale;
  const x = Math.floor(b.x * k);
  const y = Math.floor(b.y * k);
  return { x, y, w: Math.ceil((b.x + b.w) * k) - x, h: Math.ceil((b.y + b.h) * k) - y };
}

export function clampToBounds(b: Box, bounds: Size): Box {
  const x = Math.max(0, Math.min(b.x, bounds.w));
  const y = Math.max(0, Math.min(b.y, bounds.h));
  return { x, y, w: Math.max(0, Math.min(b.x + b.w, bounds.w) - x), h: Math.max(0, Math.min(b.y + b.h, bounds.h) - y) };
}

export const pad = (b: Box, px: number, bounds: Size): Box =>
  clampToBounds({ x: b.x - px, y: b.y - px, w: b.w + 2 * px, h: b.h + 2 * px }, bounds);

export function union(a: Box, b: Box): Box {
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y };
}

function overlapArea(a: Box, b: Box): number {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}

export const intersects = (a: Box, b: Box): boolean => overlapArea(a, b) > 0;

export function iou(a: Box, b: Box): number {
  const inter = overlapArea(a, b);
  const total = a.w * a.h + b.w * b.h - inter;
  return total > 0 ? inter / total : 0;
}
