import { afterEach, describe, expect, it } from 'vitest';
import { ModelLoadError, configureOrt, createSession } from '../../src/vision/runtime';
import { ORT_BASE, MODEL_BASE } from '../helpers/urls';

const realGpu = Object.getOwnPropertyDescriptor(Navigator.prototype, 'gpu');
afterEach(() => {
  delete (navigator as { gpu?: unknown }).gpu;
  if (realGpu) Object.defineProperty(Navigator.prototype, 'gpu', realGpu);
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
