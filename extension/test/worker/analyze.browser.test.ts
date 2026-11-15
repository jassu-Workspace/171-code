import { page } from 'vitest/browser';
import { beforeAll, describe, expect, it } from 'vitest';
import { rectsForRange, snapshotPage } from '../../src/content/snapshot';
import { NerModel } from '../../src/pii/ner';
import { redactImage } from '../../src/redact/image';
import { TokenMap } from '../../src/redact/tokens';
import { verhoeffCheckDigit } from '../../src/pii/validators';
import { findSpans, toDetections, type Models } from '../../src/worker/analyze';
import { FaceDetector } from '../../src/vision/faces';
import { Ocr } from '../../src/vision/ocr';
import { configureOrt } from '../../src/vision/runtime';
import { MODEL_BASE, ORT_BASE } from '../helpers/urls';

let models: Models;
beforeAll(async () => {
  configureOrt(ORT_BASE);
  const [faces, ocr, ner] = await Promise.all([FaceDetector.load(MODEL_BASE), Ocr.load(MODEL_BASE), NerModel.load(MODEL_BASE)]);
  models = { faces, ocr, ner };
});

const aadhaar = '23456789012' + String(verhoeffCheckDigit('23456789012'));

function mountKyc(): void {
  document.body.innerHTML = `
    <form style="font:16px Arial;padding:16px;background:#fff">
      <p>Call 98765 43210 for help</p>
      <label>Full name <input autocomplete="name" value="Priya Sharma"></label><br>
      <label>Email <input type="email" value="priya@example.in"></label><br>
      <label>Aadhaar <input name="aadhaar" value="${aadhaar}"></label><br>
      <label>Password <input type="password" value="hunter22"></label><br>
      <button>Submit</button>
    </form>`;
}

async function capture(): Promise<ImageBitmap> {
  const b64 = await page.screenshot({ save: false, base64: true });
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  return createImageBitmap(new Blob([bytes], { type: 'image/png' }));
}

describe('analysis pipeline', () => {
  it('finds DOM, rule and NER PII and redacts every box', async () => {
    mountKyc();
    const snap = snapshotPage(document, window);
    const frame = await capture();
    const stage = await findSpans(frame, snap, 'Fill this form', models);
    const runHits = stage.hits.filter((h) => h.sourceKind === 'run');
    const rects = runHits.map((h) => rectsForRange(h.sourceId, h.start, h.end));
    const dets = toDetections(stage, rects, snap);
    const types = new Set(dets.map((d) => d.type));
    for (const t of ['PASSWORD', 'EMAIL', 'AADHAAR', 'PHONE', 'PERSON'] as const) expect(types).toContain(t);

    const tokens = new TokenMap({});
    const { jpeg, redactions, scale, original } = await redactImage(frame, dets, tokens, 1280);
    expect(redactions.length).toBeGreaterThanOrEqual(dets.length);
    // Local unredacted copy at the same size, for the on-device dashboard.
    expect(original.type).toBe('image/jpeg');
    const orig = await createImageBitmap(original);
    expect([orig.width, orig.height]).toEqual([(await createImageBitmap(jpeg)).width, (await createImageBitmap(jpeg)).height]);
    const out = await createImageBitmap(jpeg);
    const g = new OffscreenCanvas(out.width, out.height).getContext('2d')!;
    g.drawImage(out, 0, 0);
    for (const d of dets) {
      const x = Math.floor(d.box.x * scale) + 1;
      const y = Math.floor(d.box.y * scale) + 1;
      const w = Math.max(1, Math.floor(d.box.w * scale) - 2);
      const h = Math.max(1, Math.floor(d.box.h * scale) - 2);
      const px = g.getImageData(x, y, w, h).data;
      let sum = 0;
      for (let i = 0; i < px.length; i += 4) sum += (px[i]! + px[i + 1]! + px[i + 2]!) / 3;
      // label text is white but small; mean stays dark
      expect(sum / (px.length / 4)).toBeLessThanOrEqual(110);
    }
  });
});
