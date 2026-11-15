import { describe, expect, it } from 'vitest';
import { cssToImage, intersects, iou, pad, union } from '../../src/shared/geometry';

describe('geometry', () => {
  it('cssToImage handles fractional dpr', () => {
    expect(cssToImage({ x: 10, y: 10, w: 100, h: 20 }, 1.5, 1)).toEqual({ x: 15, y: 15, w: 150, h: 30 });
  });
  it('cssToImage never shrinks coverage when rounding', () => {
    const b = cssToImage({ x: 10.3, y: 7.7, w: 33.3, h: 9.1 }, 1.25, 0.5);
    // exact: x=6.4375 y=4.8125 right=27.25 bottom=10.5
    expect(b.x).toBeLessThanOrEqual(6.4375);
    expect(b.y).toBeLessThanOrEqual(4.8125);
    expect(b.x + b.w).toBeGreaterThanOrEqual(27.25);
    expect(b.y + b.h).toBeGreaterThanOrEqual(10.5);
  });
  it('pad clamps to bounds', () => {
    expect(pad({ x: 2, y: 2, w: 10, h: 10 }, 4, { w: 14, h: 100 })).toEqual({ x: 0, y: 0, w: 14, h: 16 });
  });
  it('iou of identical = 1, disjoint = 0', () => {
    const a = { x: 0, y: 0, w: 10, h: 10 };
    expect(iou(a, a)).toBe(1);
    expect(iou(a, { x: 20, y: 20, w: 5, h: 5 })).toBe(0);
    expect(iou(a, { x: 5, y: 0, w: 10, h: 10 })).toBeCloseTo(50 / 150);
  });
  it('union and intersects', () => {
    expect(union({ x: 0, y: 0, w: 2, h: 2 }, { x: 5, y: 1, w: 1, h: 4 })).toEqual({ x: 0, y: 0, w: 6, h: 5 });
    expect(intersects({ x: 0, y: 0, w: 2, h: 2 }, { x: 2, y: 0, w: 2, h: 2 })).toBe(false);
    expect(intersects({ x: 0, y: 0, w: 2, h: 2 }, { x: 1, y: 1, w: 2, h: 2 })).toBe(true);
  });
});
