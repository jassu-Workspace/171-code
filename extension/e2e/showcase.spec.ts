import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, openAgent, runGoal, test } from './fixtures';

// Opt-in: SHOWCASE=1 npx playwright test e2e/showcase.spec.ts --project dpr-1
// Writes eval/out/showcase/<page>-original.png and <page>-sent.jpg (what the planner received).
const OUT = join(import.meta.dirname, '..', '..', 'eval', 'out', 'showcase');

for (const path of ['/kyc/', '/mail/', '/profile/', '/store/']) {
  test(`showcase ${path}`, async ({ extContext, extensionId, server }) => {
    test.skip(process.env.SHOWCASE !== '1', 'set SHOWCASE=1');
    server.script = () => ({ type: 'done', message: 'observed' });
    const { panel, demo } = await openAgent(extContext, extensionId, server, path);
    if (path === '/mail/') await demo.locator('[data-open="invoice"]').click();
    await mkdir(OUT, { recursive: true });
    const name = path.replaceAll('/', '');
    await writeFile(join(OUT, `${name}-original.png`), await demo.screenshot());
    expect(await runGoal(panel, 'Look at this page')).toMatch(/^DONE/);
    const req = server.requests[0]!;
    await writeFile(join(OUT, `${name}-sent.jpg`), Buffer.from(req.screenshot_jpeg_b64, 'base64'));
    await writeFile(join(OUT, `${name}-request.json`), JSON.stringify({ ...req, screenshot_jpeg_b64: '<jpeg>' }, null, 2));
  });
}
