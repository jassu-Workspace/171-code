import type { WorkerReply, WorkerRequest } from '../worker/protocol';

/** One request at a time: the models share one inference session. */
let queue: Promise<unknown> = Promise.resolve();

/**
 * Send one request and wait for its reply. A worker whose GPU device was lost never answers and may throw
 * outside any handler, so a timeout or an `error` event becomes an error reply instead of a hang.
 */
export function callWorker(worker: Worker, msg: WorkerRequest, transfer: Transferable[], timeoutMs: number): Promise<WorkerReply> {
  const p = queue.then(
    () =>
      new Promise<WorkerReply>((resolve) => {
        const finish = (r: WorkerReply) => {
          clearTimeout(timer);
          worker.removeEventListener('message', onMessage);
          worker.removeEventListener('error', onError);
          resolve(r);
        };
        const onMessage = (e: Event) => finish((e as MessageEvent<WorkerReply>).data);
        const onError = (e: Event) => finish({ kind: 'error', message: `worker failed: ${(e as ErrorEvent).message || 'unknown error'}` });
        const timer = setTimeout(() => finish({ kind: 'error', message: `worker timed out after ${Math.round(timeoutMs / 1000)} s` }), timeoutMs);
        worker.addEventListener('message', onMessage);
        worker.addEventListener('error', onError);
        worker.postMessage(msg, transfer);
      }),
  );
  queue = p;
  return p;
}
