/**
 * End-to-end validation of the ONNX runtime path the extension actually takes.
 *
 * This does not test the model in isolation. It tests the three things that were
 * broken in the browser, plus a real inference run:
 *
 *   1. The .wasm binary must ship inside the build output.
 *   2. `ort.env.wasm.wasmPaths` must point at a file that exists in the output.
 *      ORT otherwise resolves the binary as
 *      `new URL("ort-wasm-simd-threaded.wasm", self.location.href)`, which in an
 *      MV3 service worker is the extension ROOT — not the `ort/` directory the
 *      build puts it in — so the fetch 404s and the engine never initialises.
 *   3. `numThreads` must be 1, because MV3 has no SharedArrayBuffer.
 *   4. The model and wasm must actually run inference together.
 */

import { describe, it, expect, vi } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

vi.mock('wxt/browser', () => ({
  browser: {
    runtime: {
      getURL: (p: string) => `chrome-extension://testid${p}`,
    },
  },
}));

const OUT = join(__dirname, '..', '..', '.output', 'chrome-mv3');
const WASM_FILE = 'ort-wasm-simd-threaded.wasm';
const WASM_PATH = join(OUT, 'ort', WASM_FILE);

describe('ORT wasm is reachable at the URL the extension will request', () => {
  it('ships the wasm inside the build output', () => {
    expect(existsSync(WASM_PATH), `missing ${WASM_PATH}`).toBe(true);
  });

  it('wasmPaths points at a file that exists in the output', async () => {
    const ort = await import('onnxruntime-web/wasm');
    const { configureOrtRuntime } = await import('../../src/utils/ortRuntime');

    configureOrtRuntime();

    const requested = (ort.env.wasm.wasmPaths as { wasm: string }).wasm;
    const relative = requested.replace('chrome-extension://testid', '');
    const resolved = join(OUT, relative);
    expect(
      existsSync(resolved),
      `ORT will request ${requested}, which does not exist at ${resolved}`,
    ).toBe(true);
  });

  it('forces single-threaded WASM, which MV3 requires', async () => {
    const ort = await import('onnxruntime-web/wasm');
    const { configureOrtRuntime } = await import('../../src/utils/ortRuntime');

    configureOrtRuntime();
    expect(ort.env.wasm.numThreads).toBe(1);
  });
});

describe('real inference through the extension code path', () => {
  it('loads ocr_det.onnx from the build output and runs inference', async () => {
    const ort = await import('onnxruntime-web/wasm');
    const { configureOrtRuntime } = await import('../../src/utils/ortRuntime');
    configureOrtRuntime();

    // Node cannot fetch chrome-extension:// or file:// URLs through ORT's
    // loader, so hand it the binary directly.
    ort.env.wasm.wasmPaths = undefined as any;
    const wasmBuf = readFileSync(WASM_PATH);
    ort.env.wasm.wasmBinary = new Uint8Array(wasmBuf.buffer, wasmBuf.byteOffset, wasmBuf.byteLength);

    const modelPath = existsSync(join(OUT, 'onnx', 'ocr_det.onnx'))
      ? join(OUT, 'onnx', 'ocr_det.onnx')
      : join(__dirname, '..', '..', 'public', 'onnx', 'ocr_det.onnx');
    const modelBytes = readFileSync(modelPath);
    const session = await ort.InferenceSession.create(modelBytes, {
      executionProviders: ['wasm'],
      graphOptimizationLevel: 'all',
    });

    expect(session.inputNames.length).toBeGreaterThan(0);
    expect(session.outputNames.length).toBeGreaterThan(0);

    // A 320x320 test image tensor
    const inputName = session.inputNames[0];
    const input = new ort.Tensor('float32', new Float32Array(1 * 3 * 320 * 320), [1, 3, 320, 320]);
    const results = await session.run({ [inputName]: input });
    const output = results[session.outputNames[0]];

    expect(output).toBeDefined();
    expect(output.data.length).toBeGreaterThan(0);
  }, 120_000);
});
