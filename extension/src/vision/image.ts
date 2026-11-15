import type { Box } from '../shared/geometry';

export type Source = ImageBitmap | OffscreenCanvas;

export type TensorOptions = {
  /** Channel order of the output tensor. */
  order: 'RGB' | 'BGR';
  /** value = (pixel·scale − mean[c]) / std[c], c in output channel order. */
  scale: number;
  mean: readonly [number, number, number];
  std: readonly [number, number, number];
  /** Size the source is drawn at (top-left); the rest of the tensor is zero padding. Defaults to w/h. */
  drawW?: number;
  drawH?: number;
};

export const RAW_0_255: Omit<TensorOptions, 'order'> = { scale: 1, mean: [0, 0, 0], std: [1, 1, 1] };

/** Crop `src` (or whole image), resize to w×h and return an NCHW float tensor. */
export function toCHW(img: Source, w: number, h: number, opt: TensorOptions, src?: Box): Float32Array {
  const drawW = opt.drawW ?? w;
  const drawH = opt.drawH ?? h;
  const canvas = new OffscreenCanvas(w, h);
  const g = canvas.getContext('2d', { willReadFrequently: true });
  if (!g) throw new Error('2d context unavailable');
  const s = src ?? { x: 0, y: 0, w: img.width, h: img.height };
  g.drawImage(img, s.x, s.y, s.w, s.h, 0, 0, drawW, drawH);
  const px = g.getImageData(0, 0, w, h).data;
  const plane = w * h;
  const out = new Float32Array(3 * plane);
  const idx = opt.order === 'RGB' ? [0, 1, 2] : [2, 1, 0];
  for (let c = 0; c < 3; c++) {
    const srcC = idx[c]!;
    const m = opt.mean[c]!;
    const sd = opt.std[c]!;
    const base = c * plane;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const p = y * w + x;
        out[base + p] = x < drawW && y < drawH ? (px[p * 4 + srcC]! * opt.scale - m) / sd : 0;
      }
    }
  }
  return out;
}

export const roundUp = (v: number, k: number): number => Math.max(k, Math.ceil(v / k) * k);
