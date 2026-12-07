// Real-site run: the real extension in a headed Chromium, the real planner on :8080. LIVE=1 only. Never signs in.
import { chromium, expect, test, type BrowserContext, type Page } from '@playwright/test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { VAULT, openAgent } from './fixtures';

const DIST = join(import.meta.dirname, '..', 'dist', 'chrome');
const OUT = join(import.meta.dirname, '..', '..', 'eval', 'out', 'live');
const PLANNER = 'http://localhost:8080';
const TASK_MS = 6 * 60_000;
/** Dialogs the harness declines: anything that spends money, deletes, signs in or touches the vault. */
const RISKY = /pay|order|purchase|buy now|delete|remove|sign in|log in|password|card|otp|fill your saved/i;

type Live = { id: string; site: string; start: string; goal: string; ok: (url: string, title: string, text: string) => boolean };
const TASKS: Live[] = [
  { id: 'amazon-search', site: 'Amazon India', start: 'https://www.amazon.in/', goal: 'Search for 1TB external hard disk and open the first product in the results', ok: (u) => /\/dp\/|\/gp\/product|\/sspa\//.test(u) },
  { id: 'amazon-cart', site: 'Amazon India', start: 'https://www.amazon.in/', goal: 'Search for a 1TB external hard disk, open a product and add it to the cart. Do not check out or sign in.', ok: (u, _t, x) => /cart/.test(u) || /Added to Cart|Cart Subtotal|Proceed to Buy/i.test(x) },
  { id: 'wikipedia', site: 'Wikipedia', start: 'https://en.wikipedia.org/wiki/Main_Page', goal: 'Search for Chandrayaan-3 and open its article', ok: (_u, t) => /Chandrayaan-3/.test(t) },
  { id: 'github', site: 'GitHub', start: 'https://github.com/', goal: 'Search for onnxruntime-web and open the first repository in the results', ok: (u) => /github\.com\/[^/]+\/[^/?]+\/?$/.test(u) && !/\/search/.test(u) },
  { id: 'hacker-news', site: 'Hacker News', start: 'https://news.ycombinator.com/', goal: 'Open the comments page of the top story', ok: (u) => /item\?id=/.test(u) },
  { id: 'linkedin-jobs', site: 'LinkedIn (public, signed out)', start: 'https://www.linkedin.com/jobs/search?keywords=python%20developer&location=India', goal: 'Open the first job posting in the list. Do not sign in.', ok: (u) => /linkedin\.com\/jobs\/view\//.test(u) },
  { id: 'flipkart', site: 'Flipkart', start: 'https://www.flipkart.com/', goal: 'Search for 1TB hard disk and open the first product in the results', ok: (u) => /\/p\/|pid=/.test(u) },
  { id: 'bbc-news', site: 'BBC News', start: 'https://www.bbc.com/news', goal: 'Open the first top story', ok: (u) => /\/news\/(articles|[a-z-]+-\d{6,})/.test(u) },
  { id: 'pypi', site: 'PyPI', start: 'https://pypi.org/', goal: 'Search for fastapi and open the fastapi package page', ok: (u) => /pypi\.org\/project\/fastapi\/?/.test(u) },
  { id: 'mdn', site: 'MDN Web Docs', start: 'https://developer.mozilla.org/en-US/', goal: 'Search for Array.prototype.map and open that reference page', ok: (u) => /Global_Objects\/Array\/map/.test(u) },
];

const apiKey = (() => {
  if (!process.env.LIVE) return '';
  const env = readFileSync(join(import.meta.dirname, '..', '..', 'server', '.env'), 'utf8');
  return /^VEILSIGHT_API_KEY=(.+)$/m.exec(env)?.[1]?.trim() ?? '';
})();

test.describe.configure({ mode: 'serial' });
test.skip(!process.env.LIVE, 'set LIVE=1 to run against real websites');

let ctx: BrowserContext;
let extensionId = '';
const sent: { task: string; bytes: number; vaultLeak: boolean }[] = [];
let current = '';
const results: Record<string, unknown>[] = [];

test.beforeAll(async () => {
  expect(apiKey, 'VEILSIGHT_API_KEY missing in server/.env').not.toBe('');
  expect((await fetch(`${PLANNER}/healthz`)).ok, 'planner must be running on :8080').toBe(true);
  mkdirSync(OUT, { recursive: true });
  ctx = await chromium.launchPersistentContext('', {
    channel: 'chromium',
    headless: false,
    viewport: null,
    args: [`--disable-extensions-except=${DIST}`, `--load-extension=${DIST}`, '--window-size=1280,900'],
  });
  const sw = ctx.serviceWorkers()[0] ?? (await ctx.waitForEvent('serviceworker'));
  extensionId = new URL(sw.url()).host;
  ctx.on('request', (r) => {
    if (r.method() !== 'POST' || !r.url().endsWith('/v1/step')) return;
    const body = r.postData() ?? '';
    const low = body.toLowerCase();
    sent.push({ task: current, bytes: body.length, vaultLeak: Object.values(VAULT).some((v) => low.includes(v.toLowerCase())) });
  });
});
test.afterAll(async () => {
  writeFileSync(join(OUT, 'results.json'), JSON.stringify({ results, sent, date: new Date().toISOString() }, null, 1));
  await ctx?.close().catch(() => undefined); // results are already on disk; a slow Chrome exit is not a test failure
});

const pageOf = async (c: BrowserContext): Promise<Page | undefined> => {
  for (const p of c.pages()) {
    if (p.url().startsWith('chrome-extension://') || p.url() === 'about:blank') continue;
    if ((await p.evaluate(() => document.visibilityState).catch(() => '')) === 'visible') return p;
  }
  return c.pages().find((p) => !p.url().startsWith('chrome-extension://'));
};

for (const t of TASKS) {
  test(`${t.id}: ${t.goal}`, async () => {
    test.setTimeout(TASK_MS + 120_000);
    current = t.id;
    const t0 = Date.now();
    const { panel } = await openAgent(ctx, extensionId, { url: PLANNER }, t.start, apiKey);
    await panel.getByRole('textbox', { name: 'What should the agent do?' }).fill(t.goal);
    await panel.getByRole('button', { name: 'Run' }).click();

    const final = panel.locator('li', { hasText: /^(DONE|FAILED|BLOCKED|STOPPED) after/ });
    const dialog = panel.getByRole('dialog');
    const dialogs: { text: string; decision: string }[] = [];
    let timedOut = false;
    while (!(await final.count())) {
      if (await dialog.isVisible().catch(() => false)) {
        const text = ((await dialog.textContent()) ?? '').replace(/\s+/g, ' ').trim();
        const decision = RISKY.test(text) ? 'Decline' : 'Allow once';
        dialogs.push({ text: text.slice(0, 200), decision });
        await dialog.getByRole('button', { name: decision }).click().catch(() => undefined);
      } else if (Date.now() - t0 > TASK_MS) {
        timedOut = true;
        await panel.getByRole('button', { name: 'Stop' }).click().catch(() => undefined);
        await final.waitFor({ timeout: 60_000 }).catch(() => undefined);
        break;
      }
      await panel.waitForTimeout(400);
    }
    const status = ((await final.first().textContent().catch(() => '')) ?? '').trim();
    const log = await panel.locator('ol li').allTextContents();
    const page = await pageOf(ctx);
    const url = page?.url() ?? '';
    const title = (await page?.title().catch(() => '')) ?? '';
    const text = (await page?.evaluate(() => document.body?.innerText.slice(0, 20000) ?? '').catch(() => '')) ?? '';
    await page?.screenshot({ path: join(OUT, `${t.id}-page.png`) }).catch(() => undefined);
    await panel.screenshot({ path: join(OUT, `${t.id}-panel.png`) }).catch(() => undefined);
    const blocker = /captcha|robot|are you human|unusual traffic|authwall|sign in|log in to continue/i.test(`${title} ${url} ${text.slice(0, 600)}`);
    const verified = t.ok(url, title, text);
    results.push({
      id: t.id, site: t.site, goal: t.goal, start: t.start, status, verified, blocker, timedOut,
      ms: Date.now() - t0, finalUrl: url, finalTitle: title, dialogs, log,
      requests: sent.filter((s) => s.task === t.id).length,
    });
    console.log(`[live] ${t.id}: ${status || 'no status'} | verified=${verified} | ${url}`);
    for (const p of ctx.pages()) await p.close().catch(() => undefined);
  });
}
