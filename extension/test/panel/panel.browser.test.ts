import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AgentEvent, TaskResult } from '../../src/agent/loop';
import { mountPanel, type PanelDeps } from '../../src/panel/app.js';
import type { TaskRunner } from '../../src/panel/runner';
import type { PanelStore, StoredState } from '../../src/panel/store';
import type { StepRequest } from '../../src/shared/step';

function memoryStore(initial: Partial<StoredState> = {}): PanelStore & { state: StoredState } {
  const state: StoredState = { settings: { serverUrl: '', apiKey: '' }, vault: {}, rememberVault: false, ...initial };
  return {
    state,
    load: () => Promise.resolve(structuredClone(state)),
    saveSettings: (s) => ((state.settings = s), Promise.resolve()),
    saveVault: (v, remember) => ((state.vault = v), (state.rememberVault = remember), Promise.resolve()),
  };
}

const READY = { settings: { serverUrl: 'https://planner.example', apiKey: 'k' } };
const idle: TaskRunner = async function* () {
  await Promise.resolve();
  return { status: 'done', summary: 'ok', steps: 0 };
};

function fakeHub() {
  return { startRun: vi.fn(), recordStep: vi.fn(), recordAction: vi.fn(), log: vi.fn(), endRun: vi.fn(), setEngine: vi.fn() };
}

let root: HTMLElement;
async function mount(over: Partial<PanelDeps> = {}) {
  root = document.body.appendChild(document.createElement('div'));
  const deps: PanelDeps = { store: memoryStore(), runner: idle, hub: fakeHub(), openDashboard: vi.fn(), ...over };
  await mountPanel(root, deps);
  return deps;
}
afterEach(() => {
  root?.remove();
  document.querySelectorAll('dialog').forEach((d) => d.remove());
});

const q = <T extends Element>(sel: string) => root.querySelector<T>(sel)!;
const byRole = (role: string, name: string) =>
  Array.from(root.querySelectorAll(`[role="${role}"]`)).find((e) => e.textContent?.trim() === name) as HTMLElement | undefined;
const button = (name: string) =>
  Array.from(document.querySelectorAll('button')).find((b) => (b.getAttribute('aria-label') ?? b.textContent?.trim()) === name)!;
const field = (label: string) => {
  const l = Array.from(root.querySelectorAll('label')).find((x) => x.querySelector('span')?.textContent?.trim() === label);
  return l!.querySelector('input,textarea') as HTMLInputElement;
};
const type = (el: HTMLInputElement | HTMLTextAreaElement, v: string) => {
  el.value = v;
  el.dispatchEvent(new Event('input', { bubbles: true }));
};
const tick = (ms = 20) => new Promise((r) => setTimeout(r, ms));

describe('side panel', () => {
  it('has the four tabs and opens the dashboard', async () => {
    const deps = await mount();
    for (const name of ['Task', 'Preview', 'Vault', 'Settings']) expect(byRole('tab', name)).toBeDefined();
    button('Open dashboard').click();
    expect(deps.openDashboard).toHaveBeenCalledOnce();
  });

  it('keeps Run disabled until the planner is configured and a goal is typed', async () => {
    await mount();
    type(q('#goal'), 'Fill the form');
    expect(button('Run').disabled).toBe(true);
    root.remove();
    await mount({ store: memoryStore(READY) });
    expect(button('Run').disabled).toBe(true);
    type(q('#goal'), 'Fill the form');
    expect(button('Run').disabled).toBe(false);
  });

  it('rejects a plain-http remote planner and saves a local one', async () => {
    const store = memoryStore();
    await mount({ store });
    byRole('tab', 'Settings')!.click();
    type(field('Server URL'), 'http://example.com');
    type(field('API key'), 'k');
    button('Save settings').click();
    await tick();
    expect(q('[role="alert"]').textContent).toMatch(/https/);
    expect(store.state.settings.serverUrl).toBe('');
    type(field('Server URL'), 'http://localhost:8080/');
    button('Save settings').click();
    await tick();
    expect(store.state.settings).toEqual({ serverUrl: 'http://localhost:8080', apiKey: 'k' });
  });

  it('never shows vault values as text and masks fields until focused', async () => {
    await mount({ store: memoryStore({ vault: { EMAIL: 'priya@example.in' } }) });
    byRole('tab', 'Vault')!.click();
    const email = field('Email');
    expect(document.body.innerText).not.toContain('priya@example.in');
    expect(email.type).toBe('password');
    email.focus();
    expect(email.type).toBe('text');
    email.blur();
    expect(email.type).toBe('password');
  });

  it('asks before risky actions with Decline focused, and records the run for the dashboard', async () => {
    const hub = fakeHub();
    let confirmed: boolean | undefined;
    const runner: TaskRunner = async function* (_g, _v, _s, ui): AsyncGenerator<AgentEvent, TaskResult> {
      yield {
        kind: 'step', n: 1, preview: new Blob(['x'], { type: 'image/jpeg' }), original: new Blob(['y'], { type: 'image/jpeg' }),
        request: { page: { url_origin: 'https://shop.example', title: 'Shop' }, elements: [], redactions: [], screenshot_jpeg_b64: 'AAAA' } as unknown as StepRequest,
        metrics: { marks: { observe: 5, analyze: 100, redact: 10, gate: 1, server: 400 }, totalMs: 516, modelBytes: 50_000_000, ep: { faces: 'wasm' } },
        detections: [{ type: 'EMAIL', source: 'rule', box: [1, 2, 3, 4] }], frame: { w: 800, h: 600 }, scale: 1, requestBytes: 900, imageBytes: 3,
      };
      yield { kind: 'action', n: 1, action: { type: 'click', element_id: 'e5' }, verdict: { kind: 'confirm', reason: 'may be irreversible' }, confidence: 0.6 };
      confirmed = await ui.confirm('may be irreversible', { type: 'click', element_id: 'e5' });
      return { status: 'done', summary: 'stopped before paying', steps: 1 };
    };
    await mount({ store: memoryStore(READY), runner, hub });
    type(q('#goal'), 'Buy it');
    button('Run').click();
    await tick(50);
    const dialog = document.querySelector('dialog[open]')!;
    expect(dialog.textContent).toContain('may be irreversible');
    expect(document.activeElement?.textContent?.trim()).toBe('Decline');
    button('Decline').click();
    await tick(50);
    expect(confirmed).toBe(false);
    const lines = Array.from(root.querySelectorAll('ol li'), (li) => li.textContent ?? '');
    expect(lines.at(-1)).toMatch(/^DONE after 1 step\(s\): stopped before paying/);
    expect(hub.startRun).toHaveBeenCalledWith('Buy it');
    expect(hub.recordStep).toHaveBeenCalledWith(expect.objectContaining({ n: 1, origin: 'https://shop.example', totalMs: 516, elements: 0 }));
    expect(hub.recordAction).toHaveBeenCalledWith(1, { type: 'click', element_id: 'e5' }, 'confirm', 0.6);
    expect(hub.endRun).toHaveBeenCalledWith({ status: 'done', summary: 'stopped before paying', steps: 1 });
    byRole('tab', 'Preview')!.click();
    expect(root.querySelectorAll('img[src^="blob:"]').length).toBe(2);
  });

  it('shows a runner error in the status line instead of leaving "Starting…"', async () => {
    const runner: TaskRunner = async function* () {
      await Promise.resolve();
      throw new Error('Open a website in this tab first.');
    };
    await mount({ store: memoryStore(READY), runner });
    type(q('#goal'), 'Find a disk');
    button('Run').click();
    await tick(50);
    expect(q('.progress').textContent).toBe('Open a website in this tab first.');
  });
});
