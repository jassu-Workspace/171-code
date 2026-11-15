import * as ort from 'onnxruntime-web';

export type Ep = 'webgpu' | 'wasm';
export type LoadedSession = { session: ort.InferenceSession; ep: Ep; bytes: number };

export class ModelLoadError extends Error {
  override name = 'ModelLoadError';
}

type GpuLike = { requestAdapter(): Promise<unknown> };
type DeviceLike = { lost: Promise<unknown> };

let gpuLost = false;
/** Set after a GPU fault: every later session in this worker uses WASM. */
let wasmOnly = false;

/** Point ORT at its bundled wasm/mjs files. Threads need cross-origin isolation. */
export function configureOrt(ortBase: string, forceWasm = false): void {
  wasmOnly = forceWasm;
  ort.env.wasm.wasmPaths = ortBase;
  ort.env.wasm.numThreads = globalThis.crossOriginIsolated
    ? Math.min(4, Math.max(1, navigator.hardwareConcurrency >> 1))
    : 1;
  ort.env.logLevel = 'error';
}

async function webgpuUsable(): Promise<boolean> {
  if (gpuLost || wasmOnly) return false;
  const gpu = (navigator as { gpu?: GpuLike }).gpu;
  if (!gpu) return false;
  try {
    return (await gpu.requestAdapter()) != null;
  } catch {
    return false;
  }
}

async function watchDevice(): Promise<void> {
  const holder = ort.env.webgpu as unknown as { device?: DeviceLike | Promise<DeviceLike> };
  const dev = await holder.device;
  void dev?.lost.then(() => {
    gpuLost = true;
  });
}

async function fetchModel(url: string): Promise<Uint8Array> {
  const res = await fetch(url);
  if (!res.ok) throw new ModelLoadError(`${url}: HTTP ${res.status}`);
  const buf = new Uint8Array(await res.arrayBuffer());
  if (buf.byteLength === 0) throw new ModelLoadError(`${url}: empty file`);
  return buf;
}

/** Create a session on the first execution provider that works. Throws ModelLoadError if none does. */
export async function createSession(modelUrl: string, prefer: readonly Ep[]): Promise<LoadedSession> {
  const bytes = await fetchModel(modelUrl);
  const errors: string[] = [];
  for (const ep of prefer) {
    if (ep === 'webgpu' && !(await webgpuUsable())) {
      errors.push('webgpu: no adapter');
      continue;
    }
    try {
      const session = await ort.InferenceSession.create(bytes, { executionProviders: [ep], graphOptimizationLevel: 'all', logSeverityLevel: 3 });
      if (ep === 'webgpu') await watchDevice();
      return { session, ep, bytes: bytes.byteLength };
    } catch (e) {
      errors.push(`${ep}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  throw new ModelLoadError(`${modelUrl}: ${errors.join('; ')}`);
}

let runQueue: Promise<unknown> = Promise.resolve();

/**
 * Serialize all inference in this worker. The WebGPU (JSEP) backend rejects overlapping runs, even across
 * sessions ("Session already started"); one GPU queue runs them sequentially anyway.
 */
export function runExclusive<T>(fn: () => Promise<T>): Promise<T> {
  const p = runQueue.then(fn, fn);
  runQueue = p.catch(() => undefined);
  return p;
}

export const run = (session: ort.InferenceSession, feeds: ort.InferenceSession.FeedsType): Promise<ort.InferenceSession.ReturnType> =>
  runExclusive(() => session.run(feeds));

export const isGpuLost = (): boolean => gpuLost;
export { ort };
