import type { Page } from '@playwright/test';
import { expect, openAgent, runGoal, test } from './fixtures';

type Truth = { type: string; tag: string; value: string; rect: { x: number; y: number; w: number; h: number } };

async function groundTruth(demo: Page): Promise<{ items: Truth[]; innerWidth: number }> {
  return demo.evaluate(() => ({
    innerWidth: window.innerWidth,
    items: Array.from(document.querySelectorAll<HTMLElement>('[data-pii]'))
      .map((el) => {
        const isField = el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el.tagName === 'IMG';
          // Text ground truth is the text itself, not its (often full-width) block box.
          const range = document.createRange();
          range.selectNodeContents(el);
          const r = isField ? el.getBoundingClientRect() : range.getBoundingClientRect();
        const value = el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement ? el.value : el.tagName === 'IMG' ? '' : (el.textContent ?? '');
        return { type: el.dataset.pii!, tag: el.tagName.toLowerCase(), value: value.trim(), rect: { x: r.left, y: r.top, w: r.width, h: r.height } };
      })
      .filter((t) => t.rect.w > 0 && t.rect.h > 0 && t.rect.y < window.innerHeight && t.rect.y + t.rect.h > 0),
  }));
}

/** Mean brightness inside each box (CSS px of the page) of the JPEG that was sent. */
async function meanInBoxes(panel: Page, b64: string, boxes: Truth['rect'][], innerWidth: number): Promise<number[]> {
  return panel.evaluate(
    async ({ b64, boxes, innerWidth }) => {
      const bmp = await createImageBitmap(await (await fetch(`data:image/jpeg;base64,${b64}`)).blob());
      const k = bmp.width / innerWidth;
      const g = new OffscreenCanvas(bmp.width, bmp.height).getContext('2d')!;
      g.drawImage(bmp, 0, 0);
      return boxes.map((b) => {
        const x = Math.floor(b.x * k) + 1, y = Math.floor(b.y * k) + 1;
        const w = Math.max(1, Math.floor(b.w * k) - 2), h = Math.max(1, Math.floor(b.h * k) - 2);
        const px = g.getImageData(x, y, w, h).data;
        let s = 0;
        for (let i = 0; i < px.length; i += 4) s += (px[i]! + px[i + 1]! + px[i + 2]!) / 3;
        return s / (px.length / 4);
      });
    },
    { b64, boxes, innerWidth },
  );
}

const overlaps = (a: Truth['rect'], b: number[], k: number) =>
  a.x * k < b[0]! + b[2]! && b[0]! < (a.x + a.w) * k && a.y * k < b[1]! + b[3]! && b[1]! < (a.y + a.h) * k;

for (const path of ['/kyc/', '/mail/', '/profile/', '/store/']) {
  test(`nothing marked data-pii leaves the device: ${path}`, async ({ extContext, extensionId, server }) => {
    server.script = () => ({ type: 'done', message: 'observed' });
    const { panel, demo } = await openAgent(extContext, extensionId, server, path);
    if (path === '/mail/') await demo.locator('[data-open="invoice"]').click();
    const truth = await groundTruth(demo);
    expect(truth.items.length).toBeGreaterThan(0);

    const status = await runGoal(panel, 'Look at this page');
    expect(status).toMatch(/^DONE/);
    expect(server.requests).toHaveLength(1);
    const body = server.bodies[0]!;
    const lower = body.toLowerCase();
    const digits = body.replace(/\D/g, '');

    for (const t of truth.items.filter((x) => x.value)) {
      expect(lower, `${t.type} "${t.value}" in request`).not.toContain(t.value.toLowerCase());
      const d = t.value.replace(/\D/g, '');
      if (d.length >= 6) expect(digits.includes(d), `${t.type} digits in request`).toBe(false);
    }

    const req = server.requests[0]!;
    const textBoxes = truth.items.filter((t) => t.tag !== 'img');
    const means = await meanInBoxes(panel, req.screenshot_jpeg_b64, textBoxes.map((t) => t.rect), truth.innerWidth);
    textBoxes.forEach((t, i) => expect(means[i], `${t.type} "${t.value}" is blacked out`).toBeLessThanOrEqual(110));

    const k = req.page.viewport[0] ? (await panel.evaluate(async (b) => (await createImageBitmap(await (await fetch(`data:image/jpeg;base64,${b}`)).blob())).width, req.screenshot_jpeg_b64)) / truth.innerWidth : 1;
    for (const img of truth.items.filter((t) => t.tag === 'img')) {
      const hit = req.redactions.some((r) => overlaps(img.rect, r.bbox, k) && (img.type === 'FACE' ? r.type === 'FACE' : r.source === 'ocr'));
      expect(hit, `${img.type} image has a ${img.type === 'FACE' ? 'face' : 'OCR'} redaction`).toBe(true);
    }
  });
}
