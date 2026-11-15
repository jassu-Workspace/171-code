import { beforeAll, describe, expect, it } from 'vitest';
import { findPatternPii } from '../../src/pii/patterns';
import { Ocr } from '../../src/vision/ocr';
import { configureOrt } from '../../src/vision/runtime';
import { MODEL_BASE, ORT_BASE } from '../helpers/urls';

let ocr: Ocr;
beforeAll(async () => {
  configureOrt(ORT_BASE);
  ocr = await Ocr.load(MODEL_BASE);
});

/** A page-sized frame with one "image" region containing rendered text lines. */
async function frameWithText(lines: string[], region: { x: number; y: number; w: number; h: number }): Promise<ImageBitmap> {
  const c = new OffscreenCanvas(1280, 720);
  const g = c.getContext('2d')!;
  g.fillStyle = '#f4f4f4';
  g.fillRect(0, 0, 1280, 720);
  g.fillStyle = '#ffffff';
  g.fillRect(region.x, region.y, region.w, region.h);
  g.fillStyle = '#111';
  g.font = 'bold 26px Arial, sans-serif';
  lines.forEach((l, i) => g.fillText(l, region.x + 24, region.y + 56 + i * 48));
  return createImageBitmap(c);
}

const joined = (lines: { text: string }[]) => lines.map((l) => l.text).join(' ');

describe('Ocr.readRegions', () => {
  it('reads card text inside an opaque region', async () => {
    const region = { x: 100, y: 80, w: 560, h: 220 };
    const img = await frameWithText(['4111 1111 1111 1111', 'VALID THRU 08/29', 'PRIYA SHARMA'], region);
    const { lines, unread } = await ocr.readRegions(img, [{ id: 'o1', box: region }]);
    expect(unread).toEqual([]);
    const text = joined(lines).toUpperCase();
    expect(text.replace(/\s/g, '')).toContain('4111');
    expect(text).toContain('VALID');
    for (const l of lines) {
      expect(l.regionId).toBe('o1');
      expect(l.box.x).toBeGreaterThanOrEqual(region.x - 8);
      expect(l.box.y).toBeGreaterThanOrEqual(region.y - 8);
      expect(l.box.x + l.box.w).toBeLessThanOrEqual(region.x + region.w + 8);
    }
  });

  it('reads an email that the rule detector then finds', async () => {
    const region = { x: 700, y: 300, w: 520, h: 160 };
    const img = await frameWithText(['Invoice #INV-2291', 'billing@acme.in'], region);
    const text = joined((await ocr.readRegions(img, [{ id: 'o2', box: region }])).lines);
    expect(findPatternPii(text).some((s) => s.type === 'EMAIL')).toBe(true);
  });

  it('returns nothing for no regions and reports tiny regions as unread', async () => {
    const img = await frameWithText(['x'], { x: 0, y: 0, w: 10, h: 10 });
    expect(await ocr.readRegions(img, [])).toEqual({ lines: [], unread: [] });
    // Too small to OCR: not read, but reported so it is boxed whole (fail closed).
    expect(await ocr.readRegions(img, [{ id: 'o3', box: { x: 0, y: 0, w: 10, h: 8 } }])).toEqual({ lines: [], unread: [{ x: 0, y: 0, w: 10, h: 8 }] });
  });
});
