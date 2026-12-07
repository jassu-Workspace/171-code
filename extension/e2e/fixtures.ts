import { chromium, test as base, expect, type BrowserContext, type Page } from '@playwright/test';
import { join } from 'node:path';
import { startFakeServer, type FakeServer } from './fake-server';

const DIST = join(import.meta.dirname, '..', 'dist', 'chrome');
export const DEMO = 'http://localhost:5173';
export const VAULT = { NAME: 'Priya Sharma', EMAIL: 'priya.sharma@example.in', PHONE: '9876543210', DOB: '14/02/1999', ADDRESS: '12 MG Road, Bengaluru' };

export type E2EWorkerOptions = { dpr: number };
type Worker = E2EWorkerOptions & { extContext: BrowserContext; extensionId: string };
type Test = { server: FakeServer };

export const test = base.extend<Test, Worker>({
  dpr: [1, { option: true, scope: 'worker' }],
  extContext: [
    async ({ dpr }, use) => {
      const ctx = await chromium.launchPersistentContext('', {
        channel: 'chromium',
        headless: true,
        viewport: null,
        args: [`--disable-extensions-except=${DIST}`, `--load-extension=${DIST}`, `--force-device-scale-factor=${dpr}`, "--window-size=1280,900"],
      });
      await use(ctx);
      await ctx.close();
    },
    { scope: 'worker' },
  ],
  extensionId: [
    async ({ extContext }, use) => {
      const sw = extContext.serviceWorkers()[0] ?? (await extContext.waitForEvent('serviceworker'));
      await use(new URL(sw.url()).host);
    },
    { scope: 'worker' },
  ],
  server: async ({}, use) => {
    const s = await startFakeServer(8787);
    await use(s);
    await s.close();
  },
});
export { expect };

export type Agent = { panel: Page; demo: Page; tabId: number };

/** Panel tab in one window, demo page active in its own window (so captureVisibleTab sees the page). */
export async function openAgent(ctx: BrowserContext, extensionId: string, server: Pick<FakeServer, 'url'>, path: string, apiKey = 'e2e-key'): Promise<Agent> {
  const panelUrl = `chrome-extension://${extensionId}/panel/panel.html`;
  const panel = await ctx.newPage();
  panel.on('pageerror', (e) => console.log(`[panel pageerror] ${e.message}`));
  panel.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') console.log(`[panel ${m.type()}] ${m.text()}`);
  });
  const errors: string[] = [];
  await panel.goto(panelUrl);
  await panel.evaluate(
    async ({ serverUrl, vault, apiKey }) => {
      await chrome.storage.local.set({ settings: { serverUrl, apiKey } });
      await chrome.storage.session.set({ vault });
    },
    { serverUrl: server.url, vault: VAULT, apiKey },
  );
  const demoP = ctx.waitForEvent('page');
  const tabId = await panel.evaluate(async (url) => {
    const w = await chrome.windows.create({ url, focused: true, width: 1280, height: 860 });
    const id = w?.tabs?.[0]?.id;
    if (id === undefined) throw new Error('demo window has no tab');
    return id;
  }, path.startsWith('http') ? path : `${DEMO}${path}`);
  const demo = await demoP;
  demo.on('pageerror', (e) => errors.push(e.message));
  await demo.waitForLoadState('load');
  expect(errors, 'demo page has no script errors').toEqual([]);
  await panel.goto(`${panelUrl}?tab=${tabId}`);
  return { panel, demo, tabId };
}

/** Type the goal, press Run, wait for the final status line. Returns it. */
export async function runGoal(panel: Page, goal: string, during?: (panel: Page) => Promise<void>): Promise<string> {
  await panel.getByRole('textbox', { name: 'What should the agent do?' }).fill(goal);
  await panel.getByRole('button', { name: 'Run' }).click();
  if (during) {
    try {
      await during(panel);
    } catch (e) {
      const log = await panel.locator('ol li').allTextContents();
      throw new Error(`${e instanceof Error ? e.message : String(e)}\n--- panel log ---\n${log.join('\n')}`);
    }
  }
  const final = panel.locator('li', { hasText: /^(DONE|FAILED|BLOCKED|STOPPED) after/ });
  await final.waitFor({ timeout: 150_000 });
  return (await final.textContent()) ?? '';
}
