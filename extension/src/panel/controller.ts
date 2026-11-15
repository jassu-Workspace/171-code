import { postStep } from '../agent/client';
import { captureFrame } from '../agent/capture';
import { runTask, type AgentDeps } from '../agent/loop';
import type { PageSnapshot } from '../content/snapshot';
import { api } from '../platform/browser';
import { blobToBase64, redactImage } from '../redact/image';
import type { Box } from '../shared/geometry';
import { CONTENT_CHANNEL, type ContentRequest, type ContentResponse } from '../shared/messages';
import type { SpanStage } from '../worker/analyze';
import type { WorkerReply, WorkerRequest } from '../worker/protocol';
import type { Ep } from '../vision/runtime';
import type { TaskRunner } from './runner';

declare const __E2E__: boolean;

const NAV_TIMEOUT_MS = 15_000;

type Engine = { worker: Worker; ep: Record<string, Ep>; modelBytes: number };
let engine: Promise<Engine> | null = null;
/** After an analysis failure (e.g. WebGPU device lost) the next engine is WASM-only. */
let wasmOnly = false;
let queue: Promise<unknown> = Promise.resolve();

function call(worker: Worker, msg: WorkerRequest, transfer: Transferable[] = []): Promise<WorkerReply> {
  const p = queue.then(
    () =>
      new Promise<WorkerReply>((resolve) => {
        worker.addEventListener('message', (e: MessageEvent<WorkerReply>) => resolve(e.data), { once: true });
        worker.postMessage(msg, transfer);
      }),
  );
  queue = p.catch(() => undefined);
  return p;
}

/** Lazily start the inference worker and load the models once per panel. A failed load is retried next run. */
export function getEngine(): Promise<Engine> {
  engine ??= (async () => {
    const worker = new Worker(new URL('../worker/index.ts', import.meta.url), { type: 'module' });
    const r = await call(worker, { kind: 'init', ortBase: api.runtime.getURL('ort/'), modelBase: api.runtime.getURL('models/'), wasmOnly });
    if (r.kind !== 'ready') {
      worker.terminate();
      throw new Error(r.kind === 'error' ? r.message : 'worker init failed');
    }
    return { worker, ep: r.ep, modelBytes: r.modelBytes };
  })().catch((e: unknown) => {
    engine = null;
    throw e;
  });
  return engine;
}

async function targetTab(): Promise<chrome.tabs.Tab> {
  if (__E2E__) {
    const id = Number(new URLSearchParams(location.search).get('tab'));
    if (id) return api.tabs.get(id);
  }
  const [tab] = await api.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || tab.windowId === undefined) throw new Error('no active tab');
  return tab;
}

async function inject(tabId: number): Promise<void> {
  await api.scripting.executeScript({ target: { tabId }, files: ['content.js'] });
}

function waitForLoad(tabId: number): Promise<void> {
  return new Promise((resolve) => {
    const done = () => {
      clearTimeout(timer);
      api.tabs.onUpdated.removeListener(listener);
      resolve();
    };
    const listener = (id: number, info: chrome.tabs.OnUpdatedInfo) => {
      if (id === tabId && info.status === 'complete') done();
    };
    const timer = setTimeout(done, NAV_TIMEOUT_MS);
    api.tabs.onUpdated.addListener(listener);
  });
}

/** Drop the worker so the next run starts fresh on WASM (spec: WebGPU failures fall back to WASM). */
async function resetEngine(): Promise<void> {
  const e = await engine?.catch(() => null);
  e?.worker.terminate();
  engine = null;
  wasmOnly = true;
}

/** Wires the agent loop to the real tab, worker and planner. */
export const extensionRunner: TaskRunner = async function* (goal, vault, settings, ui, signal) {
  const tab = await targetTab();
  const tabId = tab.id!;
  const windowId = tab.windowId;
  const eng = await getEngine();

  // Only these may run on a freshly injected script; getRects/execute need the snapshot's state.
  const REINJECT_OK: ReadonlySet<ContentRequest['kind']> = new Set(['snapshot', 'settle', 'cleanup']);
  const content = async <K extends ContentResponse['kind']>(req: ContentRequest, kind: K): Promise<Extract<ContentResponse, { kind: K }>> => {
    const sendOnce = () => api.tabs.sendMessage<unknown, ContentResponse | undefined>(tabId, { channel: CONTENT_CHANNEL, req });
    let res: ContentResponse | undefined;
    try {
      res = await sendOnce();
    } catch (e) {
      if (!REINJECT_OK.has(req.kind)) throw e;
      // Content script gone (navigation, reload): inject and retry once.
      await inject(tabId);
      res = await sendOnce();
    }
    if (!res) throw new Error(`content script did not answer ${req.kind}`);
    if (res.kind === 'error') throw new Error(`content: ${res.message}`);
    if (res.kind !== kind) throw new Error(`content: expected ${kind}, got ${res.kind}`);
    return res as Extract<ContentResponse, { kind: K }>;
  };

  const assertVisible = async () => {
    const t = await api.tabs.get(tabId);
    if (!t.active || t.windowId !== windowId || t.status !== 'complete') throw new Error('target tab is no longer the visible, loaded tab');
  };

  await inject(tabId);
  const deps: AgentDeps = {
    snapshot: async () => (await content({ kind: 'snapshot' }, 'snapshot')).snap,
    frameState: async () => (await content({ kind: 'state' }, 'state')).state,
    capture: async () => {
      // captureVisibleTab shows whatever tab is active in the window: make sure it is still ours.
      await assertVisible();
      const frame = await captureFrame(windowId);
      await assertVisible();
      return frame;
    },
    spans: async (frame: ImageBitmap, snap: PageSnapshot, g: string, v): Promise<SpanStage> => {
      const copy = await createImageBitmap(frame); // the worker takes ownership of the copy
      const r = await call(eng.worker, { kind: 'spans', frame: copy, snap, goal: g, vault: v }, [copy]);
      if (r.kind !== 'spans') {
        await resetEngine();
        throw new Error(r.kind === 'error' ? r.message : 'unexpected worker reply');
      }
      return r.stage;
    },
    rects: async (spans): Promise<Box[][]> => (spans.length === 0 ? [] : (await content({ kind: 'getRects', spans }, 'rects')).rects),
    redact: async (frame, dets, tokens) => {
      const r = await redactImage(frame, dets, tokens);
      return { jpegB64: await blobToBase64(r.jpeg), preview: r.jpeg, original: r.original, redactions: r.redactions, scale: r.scale };
    },
    send: (req, s) => postStep(settings, req, s),
    execute: async (action) => (await content({ kind: 'execute', action }, 'executed')).result,
    navigate: async (url) => {
      const loaded = waitForLoad(tabId);
      await api.tabs.update(tabId, { url });
      await loaded;
      await inject(tabId);
    },
    settle: async () => {
      await content({ kind: 'settle' }, 'ok');
    },
    confirm: (reason, action) => ui.confirm(reason, action),
    askUser: (message) => ui.askUser(message),
    modelBytes: eng.modelBytes,
  };
  try {
    return yield* runTask(goal, vault, deps, signal);
  } finally {
    await content({ kind: 'cleanup' }, 'ok').catch(() => undefined);
  }
};
