// @ts-check
/**
 * VeilSight side panel (plain DOM). `mountPanel` takes its dependencies so it runs the same in tests and in
 * the extension. Dynamic text is always set with textContent, never parsed as HTML.
 */
import { VAULT_KEYS } from '../shared/pii-types';
import { serverBase } from '../agent/client';
import { serverUrlError } from './store';

/** @typedef {import('./store').PanelStore} PanelStore */
/** @typedef {import('./store').Settings} Settings */
/** @typedef {import('./store').StoredState} StoredState */
/** @typedef {import('./runner').TaskRunner} TaskRunner */
/** @typedef {import('../agent/loop').AgentEvent} AgentEvent */
/** @typedef {import('../shared/step').Action} Action */
/** @typedef {import('../shared/telemetry').StepRecord} StepRecord */
/** @typedef {'info' | 'ok' | 'warn' | 'error'} Tone */

/**
 * @typedef {object} Hub
 * @property {(goal: string) => void} startRun
 * @property {(rec: StepRecord) => void} recordStep
 * @property {(n: number, action: Action, verdict: string, confidence?: number) => void} recordAction
 * @property {(e: { tone: Tone; text: string }) => void} log
 * @property {(r: { status: 'done' | 'stopped' | 'blocked' | 'failed'; summary: string; steps: number }) => void} endRun
 * @property {(info: { ep: Record<string, string>; modelBytes: number }) => void} setEngine
 */

/**
 * @typedef {object} PanelDeps
 * @property {PanelStore} store
 * @property {TaskRunner} runner
 * @property {Hub} hub
 * @property {() => void} openDashboard
 * @property {(serverUrl: string) => Promise<boolean>} [checkServer]
 */

/** @type {Record<import('../shared/pii-types').VaultKey, string>} */
const VAULT_LABELS = {
  NAME: 'Full name', EMAIL: 'Email', PHONE: 'Phone', DOB: 'Date of birth',
  ADDRESS: 'Address', PINCODE: 'Pincode', PAN: 'PAN', AADHAAR: 'Aadhaar',
};

const TABS = /** @type {const} */ (['Task', 'Preview', 'Vault', 'Settings']);

/** @type {Record<string, string>} */
const MODEL_LABELS = { faces: 'Face detector', ocrDet: 'Text detector', ocrRec: 'Text recognizer', ner: 'PII NER' };

const ICONS = {
  logo: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3 5 7v8c0 7 4.7 12.3 11 14 6.3-1.7 11-7 11-14V7L16 3Z" fill="var(--accent)"/><path d="M9.5 16s2.6-4.5 6.5-4.5 6.5 4.5 6.5 4.5-2.6 4.5-6.5 4.5S9.5 16 9.5 16Z" fill="none" stroke="var(--accent-ink)" stroke-width="1.8"/><circle cx="16" cy="16" r="2.2" fill="var(--accent-ink)"/><path d="M8 24 24 8" stroke="var(--accent-ink)" stroke-width="1.8" stroke-linecap="round"/></svg>',
  chart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5v14l12-7z" fill="currentColor"/></svg>',
  stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>',
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
};

/**
 * @template {keyof HTMLElementTagNameMap} K
 * @param {K} tag
 * @param {Record<string, string>} [attrs]
 * @param {...(Node | string)} children
 * @returns {HTMLElementTagNameMap[K]}
 */
function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') el.className = v;
    else el.setAttribute(k, v);
  }
  for (const c of children) el.append(c);
  return el;
}

/** @param {string} html */
function svg(html) {
  const span = h('span', { class: 'icon', 'aria-hidden': 'true' });
  span.innerHTML = html; // static, trusted markup from ICONS
  return span;
}

/** @param {number} n */
const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
const clock = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

/**
 * @param {AgentEvent} e
 * @returns {{ tone: Tone; text: string } | null}
 */
export function describeEvent(e) {
  switch (e.kind) {
    case 'step':
      return { tone: 'info', text: `Step ${e.n}: sent ${e.request.redactions.length} redactions, ${e.request.elements.length} elements (${Math.round(e.metrics.totalMs)} ms)` };
    case 'action': {
      const a = e.action;
      const what = `${a.type}${a.element_id ? ` ${a.element_id}` : ''}${a.text ? ` "${a.text}"` : ''}${a.url ? ` ${a.url}` : ''}`;
      if (e.verdict.kind === 'allow') return { tone: 'info', text: `→ ${what}` };
      return { tone: e.verdict.kind === 'confirm' ? 'warn' : 'error', text: `→ ${what} (${e.verdict.kind}: ${e.verdict.reason})` };
    }
    case 'needs_user':
      return { tone: 'warn', text: `Needs you: ${e.reason}` };
    case 'blocked':
      return { tone: 'error', text: `Blocked: ${e.reason}${e.leaks ? ` (${e.leaks.map((l) => `${l.type} at ${l.path}`).join(', ')})` : ''}` };
    case 'notice':
      return { tone: 'warn', text: e.message };
    case 'error':
      return { tone: 'error', text: e.message };
  }
}

/**
 * @param {Extract<AgentEvent, { kind: 'step' }>} e
 * @returns {StepRecord}
 */
function toRecord(e) {
  const { screenshot_jpeg_b64: b64, ...rest } = e.request;
  /** @type {StepRecord} */
  const rec = {
    n: e.n,
    at: Date.now(),
    origin: e.request.page.url_origin,
    title: e.request.page.title,
    timings: e.metrics.marks,
    totalMs: e.metrics.totalMs,
    modelBytes: e.metrics.modelBytes,
    ep: e.metrics.ep,
    frame: e.frame,
    scale: e.scale,
    detections: e.detections,
    redactions: e.request.redactions,
    elements: e.request.elements.length,
    requestBytes: e.requestBytes,
    imageBytes: e.imageBytes,
    request: { ...rest, screenshot_jpeg_b64: `<${b64.length} base64 chars>` },
    sent: e.preview,
  };
  if (e.metrics.heapBytes !== undefined) rec.heapBytes = e.metrics.heapBytes;
  if (e.original) rec.original = e.original;
  return rec;
}

/**
 * Modal dialog appended to <body>. Esc counts as the safe answer.
 * @param {string} title
 * @param {(dialog: HTMLDialogElement, close: (v: unknown) => void) => Node[]} body
 * @param {unknown} onCancel
 * @returns {Promise<unknown>}
 */
function modal(title, body, onCancel) {
  return new Promise((resolve) => {
    const dialog = h('dialog', { class: 'modal', 'aria-labelledby': 'modal-title' });
    /** @param {unknown} v */
    const close = (v) => {
      dialog.close();
      dialog.remove();
      resolve(v);
    };
    dialog.addEventListener('cancel', (ev) => {
      ev.preventDefault();
      close(onCancel);
    });
    dialog.append(h('h2', { id: 'modal-title' }, title), ...body(dialog, close));
    document.body.append(dialog);
    dialog.showModal();
  });
}

/**
 * @param {HTMLElement} root
 * @param {PanelDeps} deps
 */
export async function mountPanel(root, deps) {
  /** @type {StoredState} */
  let state = await deps.store.load();
  let running = false;
  /** @type {AbortController | null} */
  let abort = null;
  /** @type {string[]} */
  let objectUrls = [];

  root.className = 'app';
  root.replaceChildren();

  // ---- header -------------------------------------------------------------------------------------
  const status = h('span', { class: 'pill', 'data-state': 'idle', role: 'status' }, 'Idle');
  const dashBtn = h('button', { class: 'btn btn-ghost icon-btn', type: 'button', 'aria-label': 'Open dashboard', title: 'System monitor' }, svg(ICONS.chart));
  dashBtn.addEventListener('click', () => deps.openDashboard());
  const brand = h('div', { class: 'brand' }, svg(ICONS.logo), h('div', {}, h('strong', {}, 'VeilSight'), h('small', {}, 'Private browser agent')));
  root.append(h('header', { class: 'top' }, brand, h('div', { class: 'top-right' }, status, dashBtn)));

  // ---- tabs ---------------------------------------------------------------------------------------
  const tablist = h('nav', { class: 'tabs', role: 'tablist', 'aria-label': 'Sections' });
  /** @type {Record<string, HTMLElement>} */
  const panels = {};
  /** @type {HTMLButtonElement[]} */
  const tabButtons = [];
  for (const name of TABS) {
    const id = name.toLowerCase();
    const tab = h('button', { role: 'tab', id: `tab-${id}`, 'aria-controls': `panel-${id}`, type: 'button' }, name);
    tab.addEventListener('click', () => select(name));
    tab.addEventListener('keydown', (ev) => {
      const i = TABS.indexOf(name);
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
        const next = TABS[(i + (ev.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length] ?? 'Task';
        select(next);
        tabButtons[TABS.indexOf(next)]?.focus();
      }
    });
    tabButtons.push(tab);
    tablist.append(tab);
    panels[name] = h('section', { role: 'tabpanel', id: `panel-${id}`, 'aria-labelledby': `tab-${id}`, class: 'panel' });
  }
  root.append(tablist, ...Object.values(panels));
  /** @param {string} name */
  function select(name) {
    TABS.forEach((t, i) => {
      const on = t === name;
      tabButtons[i]?.setAttribute('aria-selected', String(on));
      tabButtons[i]?.setAttribute('tabindex', on ? '0' : '-1');
      const p = panels[t];
      if (p) p.hidden = !on;
    });
  }

  // ---- Task ---------------------------------------------------------------------------------------
  const goal = h('textarea', { id: 'goal', class: 'input', rows: '3', placeholder: 'e.g. Fill this form with my details' });
  const runBtn = h('button', { class: 'btn btn-primary', type: 'button' }, svg(ICONS.play), 'Run');
  const stopBtn = h('button', { class: 'btn', type: 'button' }, svg(ICONS.stop), 'Stop');
  const setupHint = h('p', { class: 'hint' }, 'Connect a planner in ');
  const toSettings = h('button', { class: 'linklike', type: 'button' }, 'Settings');
  toSettings.addEventListener('click', () => select('Settings'));
  setupHint.append(toSettings, ' to start.');
  const progress = h('p', { class: 'progress muted' }, 'Ready.');
  const log = h('ol', { class: 'log', 'aria-live': 'polite' });
  const empty = h('p', { class: 'empty muted' }, 'Activity appears here while the agent works.');
  panels.Task?.append(
    h('div', { class: 'card pad' },
      h('label', { class: 'field' }, h('span', {}, 'What should the agent do?'), goal),
      setupHint,
      h('div', { class: 'row' }, runBtn, stopBtn),
      progress),
    h('div', { class: 'card pad' }, h('h3', {}, 'Activity'), empty, log),
  );

  /**
   * @param {Tone} tone
   * @param {string} text
   */
  function addLine(tone, text) {
    empty.hidden = true;
    log.append(h('li', { 'data-tone': tone, 'data-time': clock() }, text));
    log.lastElementChild?.scrollIntoView({ block: 'nearest' });
  }

  // ---- Preview ------------------------------------------------------------------------------------
  const localImg = h('img', { alt: 'Current page as captured on this device' });
  const sentImg = h('img', { alt: 'Redacted screenshot that was sent to the planner' });
  const previewStats = h('dl', { class: 'stats' });
  const json = h('pre', { class: 'json mono' });
  const previewEmpty = h('p', { class: 'empty muted' }, 'Run a task to see exactly what leaves this device.');
  const previewBody = h('div', { class: 'preview', hidden: '' },
    h('figure', { class: 'shot card' }, h('figcaption', {}, h('span', {}, 'On your screen'), h('span', { class: 'tag tag-local' }, 'stays on device')), localImg),
    h('figure', { class: 'shot card' }, h('figcaption', {}, h('span', {}, 'Sent to the planner'), h('span', { class: 'tag tag-sent' }, 'redacted')), sentImg),
    previewStats,
    h('details', { class: 'card pad' }, h('summary', {}, 'Exact request body'), json));
  panels.Preview?.append(previewEmpty, previewBody);

  /** @param {Extract<AgentEvent, { kind: 'step' }>} e */
  function showPreview(e) {
    for (const u of objectUrls) URL.revokeObjectURL(u);
    objectUrls = [URL.createObjectURL(e.preview)];
    sentImg.src = objectUrls[0] ?? '';
    if (e.original) {
      const u = URL.createObjectURL(e.original);
      objectUrls.push(u);
      localImg.src = u;
    }
    previewStats.replaceChildren(
      ...[
        ['Redactions', String(e.request.redactions.length)],
        ['Elements', String(e.request.elements.length)],
        ['Request', kb(e.requestBytes)],
        ['Image', kb(e.imageBytes)],
      ].flatMap(([k, v]) => [h('dt', {}, k ?? ''), h('dd', {}, v ?? '')]),
    );
    const { screenshot_jpeg_b64: b64, ...rest } = e.request;
    json.textContent = JSON.stringify({ ...rest, screenshot_jpeg_b64: `<${b64.length} base64 chars>` }, null, 2);
    previewEmpty.hidden = true;
    previewBody.hidden = false;
  }

  // ---- Vault --------------------------------------------------------------------------------------
  /** @type {Record<string, HTMLInputElement>} */
  const vaultInputs = {};
  const remember = h('input', { type: 'checkbox' });
  const vaultSaved = h('p', { class: 'ok-msg', role: 'status' });
  const vaultForm = h('form', { class: 'card pad stack' },
    h('p', { class: 'note' }, svg(ICONS.lock), 'Your details stay on this device. The planner only sees placeholders such as ⟦VAULT.EMAIL⟧.'));
  for (const key of VAULT_KEYS) {
    const input = h('input', { class: 'input', type: 'password', autocomplete: 'off', spellcheck: 'false' });
    input.addEventListener('focus', () => (input.type = 'text'));
    input.addEventListener('blur', () => (input.type = 'password'));
    input.addEventListener('input', () => (vaultSaved.textContent = ''));
    vaultInputs[key] = input;
    vaultForm.append(h('label', { class: 'field' }, h('span', {}, VAULT_LABELS[key]), input));
  }
  vaultForm.append(
    h('label', { class: 'check' }, remember, h('span', {}, 'Remember on this device (otherwise cleared when the browser closes)')),
    h('div', { class: 'row' }, h('button', { class: 'btn btn-primary', type: 'submit' }, 'Save vault')),
    vaultSaved,
  );
  vaultForm.addEventListener('submit', (ev) => {
    ev.preventDefault();
    /** @type {import('../redact/tokens').Vault} */
    const vault = {};
    for (const key of VAULT_KEYS) {
      const v = vaultInputs[key]?.value.trim();
      if (v) vault[key] = v;
    }
    state = { ...state, vault, rememberVault: remember.checked };
    void deps.store.saveVault(vault, remember.checked);
    vaultSaved.textContent = 'Saved.';
  });
  panels.Vault?.append(vaultForm);

  // ---- Settings -----------------------------------------------------------------------------------
  const urlInput = h('input', { class: 'input', type: 'url', placeholder: 'http://localhost:8080', spellcheck: 'false' });
  const keyInput = h('input', { class: 'input', type: 'password', autocomplete: 'off', spellcheck: 'false' });
  const settingsError = h('p', { class: 'error-msg', role: 'alert', hidden: '' });
  const settingsSaved = h('p', { class: 'ok-msg', role: 'status' });
  const testBtn = h('button', { class: 'btn', type: 'button' }, 'Test connection');
  const testResult = h('span', { class: 'test-result', role: 'status' });
  const engineInfo = h('dl', { class: 'stats' }, h('dt', {}, 'On-device models'), h('dd', {}, 'Loaded on first run'));
  const settingsForm = h('form', { class: 'card pad stack', novalidate: '' },
    h('label', { class: 'field' }, h('span', {}, 'Server URL'), urlInput),
    h('label', { class: 'field' }, h('span', {}, 'API key'), keyInput),
    settingsError,
    h('div', { class: 'row' }, h('button', { class: 'btn btn-primary', type: 'submit' }, 'Save settings'), testBtn, testResult),
    settingsSaved,
  );
  settingsForm.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const url = serverBase(urlInput.value);
    urlInput.value = url;
    const err =serverUrlError(url) ?? (keyInput.value.trim() ? null : 'Enter the API key from server/.env (VEILSIGHT_API_KEY).');
    settingsError.hidden = !err;
    settingsError.textContent = err ?? '';
    settingsSaved.textContent = '';
    if (err) return;
    /** @type {Settings} */
    const s = { serverUrl: url, apiKey: keyInput.value.trim() };
    state = { ...state, settings: s };
    void deps.store.saveSettings(s);
    settingsSaved.textContent = 'Saved.';
    refreshRun();
  });
  testBtn.addEventListener('click', async () => {
    const url = serverBase(urlInput.value);
    if (serverUrlError(url) || !deps.checkServer) return;
    testResult.textContent = 'Checking…';
    testResult.dataset.state = '';
    const ok = await deps.checkServer(url);
    testResult.textContent = ok ? 'Server reachable' : 'Not reachable';
    testResult.dataset.state = ok ? 'ok' : 'bad';
  });
  panels.Settings?.append(settingsForm, h('div', { class: 'card pad' }, h('h3', {}, 'This device'), engineInfo));

  // ---- footer -------------------------------------------------------------------------------------
  root.append(h('footer', { class: 'foot' }, svg(ICONS.lock), 'Personal data is redacted on this device before anything is sent.'));

  // ---- state ----------------------------------------------------------------------------------------
  function configured() {
    return Boolean(state.settings.serverUrl && state.settings.apiKey);
  }
  function refreshRun() {
    runBtn.disabled = running || !configured() || !goal.value.trim();
    stopBtn.disabled = !running;
    setupHint.hidden = configured();
  }
  /**
   * @param {string} st
   * @param {string} label
   */
  function setStatus(st, label) {
    status.dataset.state = st;
    status.textContent = label;
  }
  goal.addEventListener('input', refreshRun);
  goal.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey) && !runBtn.disabled) runBtn.click();
  });
  stopBtn.addEventListener('click', () => abort?.abort());

  urlInput.value = state.settings.serverUrl;
  keyInput.value = state.settings.apiKey;
  remember.checked = state.rememberVault;
  for (const key of VAULT_KEYS) {
    const input = vaultInputs[key];
    if (input) input.value = state.vault[key] ?? '';
  }

  // ---- dialogs --------------------------------------------------------------------------------------
  let origin = '';
  const ui = {
    /**
     * @param {string} reason
     * @param {Action} action
     * @returns {Promise<boolean>}
     */
    confirm: (reason, action) =>
      /** @type {Promise<boolean>} */ (modal('Allow this action?', (_d, close) => {
        const decline = h('button', { class: 'btn', type: 'button', autofocus: '' }, 'Decline');
        const allow = h('button', { class: 'btn btn-primary', type: 'button' }, 'Allow once');
        decline.addEventListener('click', () => close(false));
        allow.addEventListener('click', () => close(true));
        const what = `${action.type}${action.element_id ? ` ${action.element_id}` : ''}${action.url ? ` → ${action.url}` : ''}`;
        return [
          h('p', {}, 'The agent wants to ', h('strong', {}, what), origin ? ' on ' : '', h('span', { class: 'mono' }, origin), '.'),
          h('p', { class: 'reason' }, reason),
          h('div', { class: 'actions' }, decline, allow),
        ];
      }, false)),
    /**
     * @param {string} question
     * @returns {Promise<string | null>}
     */
    askUser: (question) =>
      /** @type {Promise<string | null>} */ (modal('The agent needs your input', (_d, close) => {
        const text = h('textarea', { class: 'input', rows: '3', autofocus: '' });
        const stopTask = h('button', { class: 'btn', type: 'button' }, 'Stop task');
        const send = h('button', { class: 'btn btn-primary', type: 'button' }, 'Send answer');
        stopTask.addEventListener('click', () => close(null));
        send.addEventListener('click', () => close(text.value.trim() || null));
        return [h('label', { class: 'field' }, h('span', {}, question), text), h('div', { class: 'actions' }, stopTask, send)];
      }, null)),
  };

  // ---- run ------------------------------------------------------------------------------------------
  runBtn.addEventListener('click', async () => {
    const g = goal.value.trim();
    if (!g || running || !configured()) return;
    running = true;
    abort = new AbortController();
    log.replaceChildren();
    empty.hidden = false;
    origin = '';
    let engineSet = false;
    setStatus('running', 'Running');
    progress.textContent = 'Starting…';
    refreshRun();
    deps.hub.startRun(g);
    /**
     * @param {Tone} tone
     * @param {string} text
     */
    const say = (tone, text) => {
      addLine(tone, text);
      deps.hub.log({ tone, text });
    };
    try {
      const gen = deps.runner(g, state.vault, state.settings, ui, abort.signal);
      for (;;) {
        const r = await gen.next();
        if (r.done) {
          const res = r.value;
          const tone = res.status === 'done' ? 'ok' : res.status === 'stopped' ? 'warn' : 'error';
          say(tone, `${res.status.toUpperCase()} after ${res.steps} step(s): ${res.summary}`);
          deps.hub.endRun(res);
          setStatus(res.status, res.status[0]?.toUpperCase() + res.status.slice(1));
          progress.textContent = res.summary;
          break;
        }
        const e = r.value;
        if (e.kind === 'step') {
          origin = e.request.page.url_origin;
          showPreview(e);
          deps.hub.recordStep(toRecord(e));
          if (!engineSet) {
            engineSet = true;
            deps.hub.setEngine({ ep: e.metrics.ep, modelBytes: e.metrics.modelBytes });
            engineInfo.replaceChildren(
              h('dt', {}, 'On-device models'), h('dd', {}, `${(e.metrics.modelBytes / 1e6).toFixed(1)} MB`),
              ...Object.entries(e.metrics.ep).flatMap(([k, v]) => [h('dt', {}, MODEL_LABELS[k] ?? k), h('dd', {}, v === 'webgpu' ? 'WebGPU' : 'WASM')]),
            );
          }
          progress.textContent = `Step ${e.n} · ${Math.round(e.metrics.totalMs)} ms`;
        }
        if (e.kind === 'action') deps.hub.recordAction(e.n, e.action, e.verdict.kind, e.confidence);
        const line = describeEvent(e);
        if (line) say(line.tone, line.text);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      say('error', msg);
      progress.textContent = msg;
      deps.hub.endRun({ status: 'failed', summary: 'error', steps: 0 });
      setStatus('failed', 'Failed');
    } finally {
      running = false;
      abort = null;
      refreshRun();
    }
  });

  select('Task');
  refreshRun();
}
