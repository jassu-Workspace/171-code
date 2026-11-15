import { afterEach, describe, expect, it } from 'vitest';
import { ModelLoadError, configureOrt, createSession, runExclusive } from '../../src/vision/runtime';
import { ORT_BASE, MODEL_BASE } from '../helpers/urls';

const realGpu = Object.getOwnPropertyDescriptor(Navigator.prototype, 'gpu');
afterEach(() => {
  delete (navigator as { gpu?: unknown }).gpu;
  if (realGpu) Object.defineProperty(Navigator.prototype, 'gpu', realGpu);
});

describe('runExclusive', () => {
  it('never lets two inference runs overlap (JSEP rejects concurrent runs)', async () => {
    let active = 0;
    let maxActive = 0;
    const job = () => runExclusive(async () => {
      active++;
      maxActive = Math.max(maxActive, active);
      await new Promise((r) => setTimeout(r, 10));
      active--;
      return active;
    });
    await Promise.all([job(), job(), job()]);
    expect(maxActive).toBe(1);
  });
  it('keeps the queue alive after a failure', async () => {
    await expect(runExclusive(() => Promise.reject(new Error('boom')))).rejects.toThrow('boom');
    await expect(runExclusive(() => Promise.resolve(7))).resolves.toBe(7);
  });
});

describe('createSession', () => {
  configureOrt(ORT_BASE);

  it('falls back to wasm when webgpu init throws', async () => {
    Object.defineProperty(navigator, 'gpu', {
      configurable: true,
      value: { requestAdapter: () => Promise.reject(new Error('no adapter')) },
    });
    const { session, ep } = await createSession(`${MODEL_BASE}faces/face_detection_yunet_2023mar.onnx`, ['webgpu', 'wasm']);
    expect(ep).toBe('wasm');
    expect(session.inputNames.length).toBeGreaterThan(0);
  });

  it('throws ModelLoadError when the model file is missing', async () => {
    await expect(createSession(`${MODEL_BASE}nope/missing.onnx`, ['wasm'])).rejects.toBeInstanceOf(ModelLoadError);
  });
});
