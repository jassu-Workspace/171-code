import { describe, expect, it } from 'vitest';
import { callWorker } from '../../src/panel/worker-call';
import type { WorkerRequest } from '../../src/worker/protocol';

const REQ = { kind: 'init' } as unknown as WorkerRequest;

/** A worker whose behaviour the test scripts. */
class FakeWorker extends EventTarget {
  constructor(private readonly onPost: (w: FakeWorker) => void) {
    super();
  }
  postMessage() {
    this.onPost(this);
  }
  reply(data: unknown) {
    this.dispatchEvent(Object.assign(new Event('message'), { data }));
  }
}
const asWorker = (w: FakeWorker) => w as unknown as Worker;

describe('callWorker', () => {
  it('resolves with the worker reply', async () => {
    const w = new FakeWorker((x) => queueMicrotask(() => x.reply({ kind: 'ready' })));
    expect(await callWorker(asWorker(w), REQ, [], 1000)).toEqual({ kind: 'ready' });
  });

  it('turns a hung worker (lost GPU device never answers) into an error reply instead of waiting forever', async () => {
    const w = new FakeWorker(() => undefined);
    const r = await callWorker(asWorker(w), REQ, [], 50);
    expect(r).toMatchObject({ kind: 'error' });
    expect(r.kind === 'error' ? r.message : '').toMatch(/timed out/);
  });

  it('turns an uncaught worker error into an error reply', async () => {
    const w = new FakeWorker((x) => queueMicrotask(() => x.dispatchEvent(Object.assign(new Event('error'), { message: 'Device is lost' }))));
    const r = await callWorker(asWorker(w), REQ, [], 1000);
    expect(r.kind === 'error' ? r.message : '').toMatch(/Device is lost/);
  });

  it('a timed-out call does not block the next one', async () => {
    const hung = new FakeWorker(() => undefined);
    await callWorker(asWorker(hung), REQ, [], 30);
    const ok = new FakeWorker((x) => queueMicrotask(() => x.reply({ kind: 'ready' })));
    expect(await callWorker(asWorker(ok), REQ, [], 1000)).toEqual({ kind: 'ready' });
  });
});
