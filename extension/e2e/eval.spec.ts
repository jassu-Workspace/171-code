import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { DEMO, expect, openAgent, runGoal, test } from './fixtures';

// Opt-in (slow): EVAL=1 npx playwright test e2e/eval.spec.ts --project dpr-1
const EVAL_DIR = join(import.meta.dirname, '..', '..', 'demo-sites', 'eval');
const OUT = join(import.meta.dirname, '..', '..', 'eval', 'out');

test('eval: redact every generated page and record ground truth @eval', async ({ extContext, extensionId, server }) => {
  test.skip(process.env.EVAL !== '1', 'set EVAL=1 to run the evaluation');
  test.setTimeout(60 * 60_000);
  const index = JSON.parse(await readFile(join(EVAL_DIR, 'index.json'), 'utf8')) as { page: string; template: string }[];
  server.script = () => ({ type: 'done', message: 'observed' });
  const { panel, demo } = await openAgent(extContext, extensionId, server, `/eval/${index[0]!.page}`);
  const runs: unknown[] = [];

  for (const [i, item] of index.entries()) {
    if (i > 0) await demo.goto(`${DEMO}/eval/${item.page}`);
    await demo.waitForLoadState('load');
    await demo.waitForTimeout(150); // canvas-rendered images
    const truth = await demo.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>('[data-pii]'))
        .map((el) => {
          const isField = el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el.tagName === 'IMG';
          // Text ground truth is the text itself, not its (often full-width) block box.
          const range = document.createRange();
          range.selectNodeContents(el);
          const r = isField ? el.getBoundingClientRect() : range.getBoundingClientRect();
          const value = el instanceof HTMLInputElement ? el.value : el.tagName === 'IMG' ? '' : (el.textContent ?? '');
          return { type: el.dataset.pii!, tag: el.tagName.toLowerCase(), value: value.trim(), rect: { x: r.left, y: r.top, w: r.width, h: r.height } };
        })
        .filter((t) => t.rect.w > 0 && t.rect.h > 0 && t.rect.y < innerHeight && t.rect.y + t.rect.h > 0),
    );
    const innerWidth = await demo.evaluate(() => window.innerWidth);
    const before = server.requests.length;
    const t0 = Date.now();
    let clientMs = 0;
    const status = await runGoal(panel, 'Look at this page', async () => {
      await expect.poll(() => server.requests.length, { timeout: 120_000 }).toBeGreaterThan(before);
      clientMs = Date.now() - t0;
    });
    const stepMs = Date.now() - t0;
    expect(status).toMatch(/^DONE/);
    const req = server.requests[before]!;
    const body = server.bodies[before]!.toLowerCase();
    const leaks = truth
      .filter((t) => t.value && t.type !== 'PASSWORD')
      .filter((t) => body.includes(t.value.toLowerCase()) || (t.value.replace(/\D/g, '').length >= 6 && body.replace(/\D/g, '').includes(t.value.replace(/\D/g, ''))))
      .map((t) => t.type);
    const size = await panel.evaluate(async (b64) => {
      const bmp = await createImageBitmap(await (await fetch(`data:image/jpeg;base64,${b64}`)).blob());
      return [bmp.width, bmp.height];
    }, req.screenshot_jpeg_b64);
    runs.push({ ...item, innerWidth, outW: size[0], outH: size[1], truth, redactions: req.redactions, leaks, clientMs: i === 0 ? null : clientMs, stepMs: i === 0 ? null : stepMs });
  }
  await mkdir(OUT, { recursive: true });
  await writeFile(join(OUT, 'runs.json'), JSON.stringify(runs, null, 1));
});
