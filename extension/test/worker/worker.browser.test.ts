import { describe, expect, it } from 'vitest';
import type { PageSnapshot } from '../../src/content/snapshot';
import type { WorkerReply, WorkerRequest } from '../../src/worker/protocol';
import { MODEL_BASE, ORT_BASE } from '../helpers/urls';

function call(w: Worker, msg: WorkerRequest, transfer: Transferable[] = []): Promise<WorkerReply> {
  return new Promise((resolve) => {
    w.addEventListener('message', (e: MessageEvent<WorkerReply>) => resolve(e.data), { once: true });
    w.postMessage(msg, transfer);
  });
}

const snap: PageSnapshot = {
  url_origin: 'https://bank.example', title: 'Hi', viewport: [320, 200], dpr: 1, scroll: [0, 0], state: { scroll: [0, 0], epoch: 0, zoom: [1, 0, 0] }, 
  elements: [], runs: [{ id: 'r1', text: 'mail priya@example.in', rects: [], blockTag: 'p' }], opaque: [],
};

describe('inference worker', () => {
  it('loads models, reports EPs, and answers a spans request', async () => {
    const w = new Worker(new URL('../../src/worker/index.ts', import.meta.url), { type: 'module' });
    const ready = await call(w, { kind: 'init', ortBase: ORT_BASE, modelBase: MODEL_BASE });
    expect(ready.kind).toBe('ready');
    if (ready.kind === 'ready') expect(ready.modelBytes).toBeGreaterThan(40_000_000);

    const c = new OffscreenCanvas(320, 200);
    c.getContext('2d')!.fillRect(0, 0, 320, 200);
    const frame = await createImageBitmap(c);
    const reply = await call(w, { kind: 'spans', frame, snap, goal: 'reply', vault: {} }, [frame]);
    expect(reply.kind).toBe('spans');
    if (reply.kind === 'spans') expect(reply.stage.hits.some((h) => h.type === 'EMAIL')).toBe(true);
    w.terminate();
  });

  it('init with wasmOnly puts every model on WASM (I8 fallback)', async () => {
    const w = new Worker(new URL('../../src/worker/index.ts', import.meta.url), { type: 'module' });
    const ready = await call(w, { kind: 'init', ortBase: ORT_BASE, modelBase: MODEL_BASE, wasmOnly: true });
    expect(ready.kind === 'ready' && Object.values(ready.ep).every((e) => e === 'wasm')).toBe(true);
    w.terminate();
  });

  it('replies with an error when models are missing', async () => {
    const w = new Worker(new URL('../../src/worker/index.ts', import.meta.url), { type: 'module' });
    const r = await call(w, { kind: 'init', ortBase: ORT_BASE, modelBase: `${MODEL_BASE}missing/` });
    expect(r.kind).toBe('error');
    w.terminate();
  });
});
