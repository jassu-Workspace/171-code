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
    const r = await call(worker, { kind: 'init', ortBase: api.runtime.getURL('ort/'), modelBase: api.runtime.getURL('models/') });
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

/** Wires the agent loop to the real tab, worker and planner. */
export const extensionRunner: TaskRunner = async function* (goal, vault, settings, ui, signal) {
  const tab = await targetTab();
  const tabId = tab.id!;
  const windowId = tab.windowId;
  const eng = await getEngine();

  const content = async <K extends ContentResponse['kind']>(req: ContentRequest, kind: K): Promise<Extract<ContentResponse, { kind: K }>> => {
    const sendOnce = () => api.tabs.sendMessage<unknown, ContentResponse | undefined>(tabId, { channel: CONTENT_CHANNEL, req });
    let res: ContentResponse | undefined;
    try {
      res = await sendOnce();
    } catch {
      // Content script gone (navigation, reload): inject and retry once.
      await inject(tabId);
      res = await sendOnce();
    }
    if (!res) throw new Error(`content script did not answer ${req.kind}`);
    if (res.kind === 'error') throw new Error(`content: ${res.message}`);
    if (res.kind !== kind) throw new Error(`content: expected ${kind}, got ${res.kind}`);
    return res as Extract<ContentResponse, { kind: K }>;
  };

  await inject(tabId);
  const deps: AgentDeps = {
    snapshot: async () => (await content({ kind: 'snapshot' }, 'snapshot')).snap,
    scroll: async () => (await content({ kind: 'scroll' }, 'scroll')).scroll,
    capture: () => captureFrame(windowId),
    spans: async (frame: ImageBitmap, snap: PageSnapshot, g: string, v): Promise<SpanStage> => {
      const copy = await createImageBitmap(frame); // the worker takes ownership of the copy
      const r = await call(eng.worker, { kind: 'spans', frame: copy, snap, goal: g, vault: v }, [copy]);
      if (r.kind !== 'spans') throw new Error(r.kind === 'error' ? r.message : 'unexpected worker reply');
      return r.stage;
    },
    rects: async (spans): Promise<Box[][]> => (spans.length === 0 ? [] : (await content({ kind: 'getRects', spans }, 'rects')).rects),
    redact: async (frame, dets, tokens) => {
      const r = await redactImage(frame, dets, tokens);
      return { jpegB64: await blobToBase64(r.jpeg), preview: r.jpeg, redactions: r.redactions, scale: r.scale };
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
