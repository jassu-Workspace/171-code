import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { App } from '../../src/panel/App';
import { ConfirmDialog } from '../../src/panel/ConfirmDialog';
import type { PanelStore, StoredState } from '../../src/panel/store';
import type { TaskRunner } from '../../src/panel/runner';

function memoryStore(initial: Partial<StoredState> = {}): PanelStore & { state: StoredState } {
  const state: StoredState = { settings: { serverUrl: '', apiKey: '' }, vault: {}, rememberVault: false, ...initial };
  return {
    state,
    load: () => Promise.resolve(structuredClone(state)),
    saveSettings: (s) => ((state.settings = s), Promise.resolve()),
    saveVault: (v, remember) => ((state.vault = v), (state.rememberVault = remember), Promise.resolve()),
  };
}

const idleRunner: TaskRunner = async function* () {
  await Promise.resolve();
  return { status: 'done', summary: 'ok', steps: 0 };
};

describe('App', () => {
  it('renders the five tabs', async () => {
    const screen = await render(<App store={memoryStore()} runner={idleRunner} />);
    for (const name of ['Task', 'Preview', 'Vault', 'Metrics', 'Settings']) {
      await expect.element(screen.getByRole('tab', { name })).toBeVisible();
    }
  });

  it('keeps Run disabled until server URL and key are set', async () => {
    const screen = await render(<App store={memoryStore()} runner={idleRunner} />);
    await screen.getByRole('textbox', { name: 'What should the agent do?' }).fill('Fill the form');
    await expect.element(screen.getByRole('button', { name: 'Run' })).toBeDisabled();
    await screen.unmount();

    const ready = await render(
      <App store={memoryStore({ settings: { serverUrl: 'https://planner.example', apiKey: 'k' } })} runner={idleRunner} />,
    );
    await ready.getByRole('textbox', { name: 'What should the agent do?' }).fill('Fill the form');
    await expect.element(ready.getByRole('button', { name: 'Run' })).toBeEnabled();
  });

  it('settings rejects a plain-http remote server', async () => {
    const store = memoryStore();
    const screen = await render(<App store={store} runner={idleRunner} />);
    await screen.getByRole('tab', { name: 'Settings' }).click();
    await screen.getByLabelText('Server URL').fill('http://example.com');
    await screen.getByLabelText('API key').fill('k');
    await screen.getByRole('button', { name: 'Save settings' }).click();
    await expect.element(screen.getByRole('alert')).toMatchTextContent(/https/);
    expect(store.state.settings.serverUrl).toBe('');

    await screen.getByLabelText('Server URL').fill('http://localhost:8080');
    await screen.getByRole('button', { name: 'Save settings' }).click();
    await expect.poll(() => store.state.settings.serverUrl).toBe('http://localhost:8080');
  });

  it('does not render vault values as text until the field is focused', async () => {
    const store = memoryStore({ vault: { EMAIL: 'priya@example.in' } });
    const screen = await render(<App store={store} runner={idleRunner} />);
    await screen.getByRole('tab', { name: 'Vault' }).click();
    const field = screen.getByLabelText('Email');
    await expect.element(field).toBeVisible();
    expect(document.body.innerText).not.toContain('priya@example.in');
    expect((field.element() as HTMLInputElement).type).toBe('password');
    await field.click();
    expect((field.element() as HTMLInputElement).type).toBe('text');
  });
});

describe('ConfirmDialog', () => {
  it('focuses Decline by default', async () => {
    const screen = await render(
      <ConfirmDialog open reason="may be irreversible" actionText="click “Place order”" origin="https://shop.example" onAnswer={() => {}} />,
    );
    await expect.element(screen.getByRole('button', { name: 'Decline' })).toHaveFocus();
    await expect.element(screen.getByRole('dialog')).toMatchTextContent(/may be irreversible/);
  });
});
