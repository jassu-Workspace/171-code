import * as ort from 'onnxruntime-web/wasm';
import { browser } from 'wxt/browser';

/**
 * Configures the ONNX Runtime WebAssembly backend for a packaged MV3 extension.
 *
 * Two things are wrong by default and both are fatal in the browser:
 *
 * 1. ORT resolves its .wasm binary with
 *    `new URL("ort-wasm-simd-threaded.jsep.wasm", self.location.href)`. In an
 *    MV3 service worker `self.location.href` is
 *    `chrome-extension://<id>/background.js`, so it requests the binary at the
 *    extension root. The build puts it under `ort/`, so the fetch 404s and the
 *    engine never initialises. `wasmPaths` points it at the real location.
 *
 *    We use the non-JSEP build (`onnxruntime-web/wasm` +
 *    `ort-wasm-simd-threaded.wasm`). The JSEP variant needs WebGPU glue that
 *    is absent without a GPU context, and fails to instantiate with
 *    "function import requires a callable". The plain WASM build runs on the
 *    `wasm` execution provider alone, and is half the size.
 *
 * 2. `numThreads` defaults above 1, but MV3 service workers and content scripts
 *    have no SharedArrayBuffer unless the extension sets cross-origin isolation,
 *    which this one does not. Multi-threaded WASM cannot start. Forcing 1 thread
 *    is what makes inference work at all.
 */
const WASM_URL = '/ort/ort-wasm-simd-threaded.wasm';

let configured = false;

export function configureOrtRuntime(): void {
  if (configured) return;
  ort.env.wasm.wasmPaths = { wasm: browser.runtime.getURL(WASM_URL) };
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.proxy = false;
  configured = true;
}
