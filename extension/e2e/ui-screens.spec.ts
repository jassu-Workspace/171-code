import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { findId } from './fake-server';
import { expect, openAgent, runGoal, test } from './fixtures';

// Opt-in: SCREENS=1 npx playwright test e2e/ui-screens.spec.ts --project dpr-1
// Saves side panel + dashboard screenshots (light and dark) to eval/out/ui/ after a real KYC run.
const OUT = join(import.meta.dirname, '..', '..', 'eval', 'out', 'ui');

test('side panel and system monitor screenshots after a KYC run', async ({ extContext, extensionId, server }) => {
  test.skip(process.env.SCREENS !== '1', 'set SCREENS=1');
  await mkdir(OUT, { recursive: true });
  const typed = new Set<string>();
  server.script = (req) => {
    for (const [re, tok] of [[/^Full name$/, '⟦VAULT.NAME⟧'], [/^Email$/, '⟦VAULT.EMAIL⟧']] as const) {
      const id = typed.has(tok) ? undefined : findId(req, re);
      if (id) {
        typed.add(tok);
        return { type: 'type', element_id: id, text: tok };
      }
    }
    return typed.size < 2 ? { type: 'scroll', direction: 'down' } : { type: 'done', message: 'Name and email filled' };
  };
  const { panel } = await openAgent(extContext, extensionId, server, '/kyc/');

  // The dashboard is open before the run, so it must update live.
  const dashP = extContext.waitForEvent('page');
  await panel.getByRole('button', { name: 'Open dashboard' }).click();
  const dash = await dashP;
  await dash.waitForLoadState('load');
  await dash.setViewportSize({ width: 1360, height: 900 });
  await expect(dash.getByText('Waiting for a run')).toBeVisible();

  await panel.setViewportSize({ width: 400, height: 860 });
  const status = await runGoal(panel, 'Fill this KYC form with my details', async (p) => {
    const dialog = p.getByRole('dialog');
    for (let i = 0; i < 2; i++) {
      await expect(dialog).toBeVisible({ timeout: 60_000 });
      await dialog.getByRole('button', { name: 'Allow once' }).click();
      await expect(dialog).toBeHidden();
    }
  });
  expect(status).toMatch(/^DONE/);

  for (const scheme of ['light', 'dark'] as const) {
    await panel.emulateMedia({ colorScheme: scheme });
    await panel.getByRole('tab', { name: 'Task' }).click();
    await panel.screenshot({ path: join(OUT, `panel-task-${scheme}.png`) });
    await panel.getByRole('tab', { name: 'Preview' }).click();
    await panel.screenshot({ path: join(OUT, `panel-preview-${scheme}.png`), fullPage: true });
    await panel.getByRole('tab', { name: 'Settings' }).click();
    await panel.screenshot({ path: join(OUT, `panel-settings-${scheme}.png`) });

    await dash.emulateMedia({ colorScheme: scheme });
    await expect(dash.locator('.kpi').first()).toBeVisible();
    await expect(dash.locator('.status-pill')).toHaveText('Done');
    await dash.screenshot({ path: join(OUT, `dashboard-${scheme}.png`), fullPage: true });
  }
  await panel.getByRole('tab', { name: 'Task' }).click();
});
