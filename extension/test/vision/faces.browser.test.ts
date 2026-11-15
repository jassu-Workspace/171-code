import { beforeAll, describe, expect, it } from 'vitest';
import { FaceDetector } from '../../src/vision/faces';
import { nms } from '../../src/vision/nms';
import { configureOrt } from '../../src/vision/runtime';
import { MODEL_BASE, ORT_BASE } from '../helpers/urls';

let det: FaceDetector;
beforeAll(async () => {
  configureOrt(ORT_BASE);
  det = await FaceDetector.load(MODEL_BASE);
});

async function uiScreenshot(): Promise<ImageBitmap> {
  const c = new OffscreenCanvas(800, 600);
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff';
  g.fillRect(0, 0, 800, 600);
  g.fillStyle = '#1a73e8';
  g.fillRect(40, 40, 200, 48);
  g.fillStyle = '#222';
  g.font = '20px sans-serif';
  for (let i = 0; i < 12; i++) g.fillText(`Invoice line ${i}  ₹${(i + 1) * 1250}.00  status: paid`, 40, 140 + i * 34);
  g.strokeRect(500, 100, 240, 160);
  return createImageBitmap(c);
}

describe('FaceDetector', () => {
  it('finds the faces in a group photo', async () => {
    const blob = await (await fetch(`${MODEL_BASE}test-assets/largest_selfie.jpg`)).blob();
    const img = await createImageBitmap(blob);
    const faces = await det.detect(img);
    expect(faces.length).toBeGreaterThanOrEqual(5);
    for (const f of faces) {
      expect(f.score).toBeGreaterThanOrEqual(0.6);
      expect(f.x).toBeGreaterThanOrEqual(-1);
      expect(f.y).toBeGreaterThanOrEqual(-1);
      expect(f.x + f.w).toBeLessThanOrEqual(img.width + 1);
      expect(f.y + f.h).toBeLessThanOrEqual(img.height + 1);
      expect(f.w).toBeGreaterThan(8);
    }
  });

  it('finds small faces when given the image region at native resolution', async () => {
    const photo = await createImageBitmap(await (await fetch(`${MODEL_BASE}test-assets/largest_selfie.jpg`)).blob());
    const c = new OffscreenCanvas(1920, 1080);
    const g = c.getContext('2d')!;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, 1920, 1080);
    const region = { x: 1400, y: 760, w: 480, h: Math.round((480 * photo.height) / photo.width) };
    g.drawImage(photo, region.x, region.y, region.w, region.h);
    const frame = await createImageBitmap(c);
    const whole = await det.detect(frame);
    const crop = await det.detect(frame, region);
    expect(crop.length).toBeGreaterThan(whole.length);
    expect(crop.length).toBeGreaterThanOrEqual(3);
    for (const f of crop) {
      expect(f.x).toBeGreaterThanOrEqual(region.x - 1);
      expect(f.y).toBeGreaterThanOrEqual(region.y - 1);
      expect(f.x + f.w).toBeLessThanOrEqual(region.x + region.w + 1);
    }
  });

  it('finds no faces in a UI screenshot', async () => {
    expect(await det.detect(await uiScreenshot())).toEqual([]);
  });
});

describe('nms', () => {
  it('keeps the higher score of two overlapping boxes', () => {
    const kept = nms(
      [
        { x: 0, y: 0, w: 10, h: 10, score: 0.7 },
        { x: 1, y: 0, w: 10, h: 10, score: 0.9 },
        { x: 50, y: 50, w: 10, h: 10, score: 0.8 },
      ],
      0.3,
      10,
    );
    expect(kept.map((b) => b.score)).toEqual([0.9, 0.8]);
  });
});
