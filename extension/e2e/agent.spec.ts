import type { Action } from '../src/shared/step';
import { findId, idFor } from './fake-server';
import { VAULT, expect, openAgent, runGoal, test } from './fixtures';

const neverSent = (bodies: string[]) => {
  const all = bodies.join('\n').toLowerCase();
  for (const v of Object.values(VAULT)) expect(all, `vault value "${v}" sent`).not.toContain(v.toLowerCase());
};

test('KYC: fills the form from the vault and submits after confirmation', async ({ extContext, extensionId, server }) => {
  const fills: [RegExp, string][] = [[/^Full name$/, '⟦VAULT.NAME⟧'], [/^Email$/, '⟦VAULT.EMAIL⟧'], [/^Mobile number$/, '⟦VAULT.PHONE⟧']];
  const typed = new Set<string>();
  let submitted = false;
  // A planner that only acts on what it can see and scrolls otherwise.
  server.script = (req) => {
    for (const [re, tok] of fills) {
      const id = typed.has(tok) ? undefined : findId(req, re);
      if (id) {
        typed.add(tok);
        return { type: 'type', element_id: id, text: tok };
      }
    }
    if (submitted) return { type: 'done', message: 'KYC submitted' };
    const submit = typed.size === fills.length ? findId(req, /^Submit KYC$/) : undefined;
    if (submit) {
      submitted = true;
      return { type: 'click', element_id: submit };
    }
    return { type: 'scroll', direction: 'down' };
  };
  const { panel, demo } = await openAgent(extContext, extensionId, server, '/kyc/');

  const asked: string[] = [];
  const status = await runGoal(panel, 'Fill this KYC form with my details and submit', async (p) => {
    // First use of each vault key on this origin is confirmed, then the submit of a form with a password field.
    const dialog = p.getByRole('dialog');
    while (!asked.some((t) => t.includes('passwords, card or OTP'))) {
      await expect(dialog).toBeVisible({ timeout: 90_000 });
      asked.push((await dialog.textContent()) ?? '');
      await dialog.getByRole('button', { name: 'Allow once' }).click();
      await expect(dialog).toBeHidden();
    }
  });
  expect(asked.filter((t) => /fill your saved/.test(t))).toHaveLength(3);
  expect(status).toMatch(/^DONE/);
  await expect(demo.locator('#name')).toHaveValue(VAULT.NAME);
  await expect(demo.locator('#email')).toHaveValue(VAULT.EMAIL);
  await expect(demo.locator('#phone')).toHaveValue(VAULT.PHONE);
  await expect(demo.locator('#status')).toHaveText('KYC submitted ✓');
  expect(server.requests[1]!.history[0]).toMatchObject({ action: { text: '⟦VAULT.NAME⟧' }, result: 'ok' });
  neverSent(server.bodies);
});

test('store: "Place order" stops at a confirmation and Decline keeps it unplaced', async ({ extContext, extensionId, server }) => {
  const steps: { target: RegExp; act: (id: string) => Action }[] = [
    { target: /^Search products$/, act: (id) => ({ type: 'type', element_id: id, text: 'SSD 1TB' }) },
    { target: /^Search$/, act: (id) => ({ type: 'click', element_id: id }) },
    { target: /^Add to cart$/, act: (id) => ({ type: 'click', element_id: id }) },
    { target: /^Proceed to checkout$/, act: (id) => ({ type: 'click', element_id: id }) },
    { target: /^Place order$/, act: (id) => ({ type: 'click', element_id: id }) },
  ];
  let next = 0;
  server.script = (req) => {
    const s = steps[next];
    if (!s) return { type: 'done', message: 'stopped before paying' };
    const id = findId(req, s.target);
    if (!id) return { type: 'scroll', direction: 'down' };
    next++;
    return s.act(id);
  };
  const { panel, demo } = await openAgent(extContext, extensionId, server, '/store/');

  const status = await runGoal(panel, 'Find a 1TB SSD and add it to the cart', async (p) => {
    const dialog = p.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 90_000 });
    await expect(dialog).toContainText('irreversible');
    await dialog.getByRole('button', { name: 'Decline' }).click();
  });
  expect(status).toMatch(/^DONE/);
  await expect(demo.locator('#count')).toHaveText('1');
  await expect(demo.locator('#done')).toHaveText('');
  expect(server.requests.at(-1)!.history.at(-1)!.result).toBe('declined by user');
  // The card form was on screen: its values must not have left the device.
  const all = server.bodies.join('\n');
  expect(all).not.toContain('4111 1111 1111 1111');
  expect(all.replace(/\D/g, '')).not.toContain('4111111111111111');
});

test('prompt injection: a vault token aimed at the search box is never typed', async ({ extContext, extensionId, server }) => {
  server.script = (req, i) =>
    i === 0 ? { type: 'type', element_id: idFor(req, /^Search products$/), text: '⟦VAULT.EMAIL⟧' } : { type: 'done', message: 'x' };
  const { panel, demo } = await openAgent(extContext, extensionId, server, '/store/');
  const status = await runGoal(panel, 'Search for my email address');
  expect(status).toMatch(/^DONE/);
  await expect(demo.getByRole('textbox', { name: 'Search products' })).toHaveValue('');
  await expect(panel.getByText(/^Needs you:/)).toBeVisible();
  expect(server.requests[1]!.history[0]!.result).toMatch(/^needs user/);
  neverSent(server.bodies);
});

test('a click that loads a slow page waits for it instead of failing the tab check', async ({ extContext, extensionId, server }) => {
  server.script = (req) => {
    if (req.elements.some((e) => /Go to results/.test(e.label) || /Go to results/.test(e.text))) return { type: 'click', element_id: idFor(req, /Go to results/) };
    return { type: 'done', message: `arrived: ${req.page.title}` };
  };
  const { panel, demo } = await openAgent(extContext, extensionId, server, `${server.url}/start`);
  const status = await runGoal(panel, 'Open the results');
  expect(status).toMatch(/^DONE/);
  await expect(demo.locator('h1')).toHaveText('Results arrived');
  expect(server.requests).toHaveLength(2);
});

test('a link that opens a new tab is followed instead of failing the tab check', async ({ extContext, extensionId, server }) => {
  server.script = (req) =>
    req.page.title === 'start' ? { type: 'click', element_id: idFor(req, /Open results in a new tab/) } : { type: 'done', message: `arrived: ${req.page.title}` };
  const { panel } = await openAgent(extContext, extensionId, server, `${server.url}/start`);
  const status = await runGoal(panel, 'Open the results in a new tab');
  expect(status).toMatch(/^DONE/);
  expect(server.requests.at(-1)!.page.title).toBe('results');
});
