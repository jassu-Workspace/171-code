#!/usr/bin/env node
// Builds dist/chrome and dist/firefox. Flags: --package (zips via web-ext). Env: VEILSIGHT_E2E=1 (test hooks).
import { execFileSync } from 'node:child_process';
import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const E2E = process.env.VEILSIGHT_E2E === '1';
const PACKAGE = process.argv.includes('--package');
const TARGETS = ['chrome', 'firefox'];

// Only the jsep build is loaded by the default onnxruntime-web entry (WebGPU + WASM in one binary).
const ORT_FILES = ['ort-wasm-simd-threaded.jsep.mjs', 'ort-wasm-simd-threaded.jsep.wasm'];
// Shipped model files (test-assets and source yml stay out of the package).
const MODEL_FILES = [
  'faces/face_detection_yunet_2023mar.onnx',
  'ocr-det/inference.onnx',
  'ocr-rec/inference.onnx',
  'ocr-rec/dict.json',
  'ner/model_int8.onnx',
  'ner/tokenizer.json',
  'ner/tokenizer_config.json',
  'ner/config.json',
];

const readJson = async (p) => JSON.parse(await readFile(p, 'utf8'));

function merge(a, b) {
  if (Array.isArray(a) && Array.isArray(b)) return [...new Set([...a, ...b])];
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const out = { ...a };
    for (const [k, v] of Object.entries(b)) out[k] = k in a ? merge(a[k], v) : v;
    return out;
  }
  return b;
}

async function iife(entry, name, outDir) {
  await build({
    configFile: false,
    publicDir: false,
    logLevel: 'warn',
    build: {
      outDir,
      emptyOutDir: false,
      target: 'es2022',
      lib: { entry: join(ROOT, entry), formats: ['iife'], name, fileName: () => `${name}.js` },
    },
  });
}

async function buildTarget(target) {
  const out = join(ROOT, 'dist', target);
  await rm(out, { recursive: true, force: true });
  await build({
    configFile: false,
    root: join(ROOT, 'src'),
    base: './',
    publicDir: false,
    logLevel: 'warn',
    define: { __E2E__: JSON.stringify(E2E) },
    worker: { format: 'es' },
    build: {
      outDir: out,
      emptyOutDir: true,
      target: 'es2022',
      assetsInlineLimit: 0,
      chunkSizeWarningLimit: 2000,
      // Plain HTML/CSS/JS pages; emitted as panel/panel.html and dashboard/dashboard.html.
      rollupOptions: { input: [join(ROOT, 'src', 'panel', 'panel.html'), join(ROOT, 'src', 'dashboard', 'dashboard.html')] },
    },
  });
  // Vite also emits ORT's wasm (from its `new URL(..., import.meta.url)`); ORT loads from ort/ via wasmPaths instead.
  for (const f of await readdir(join(out, 'assets'))) if (/^ort-wasm.*\.wasm$/.test(f)) await rm(join(out, 'assets', f));
  await iife('src/content/index.ts', 'content', out);
  await iife('src/background/sw.ts', 'sw', out);

  await mkdir(join(out, 'ort'), { recursive: true });
  for (const f of ORT_FILES) await cp(join(ROOT, 'node_modules', 'onnxruntime-web', 'dist', f), join(out, 'ort', f));
  for (const f of MODEL_FILES) {
    const src = join(ROOT, 'public', 'models', f);
    await stat(src).catch(() => {
      throw new Error(`missing ${src}: run node scripts/fetch-models.mjs first`);
    });
    await mkdir(dirname(join(out, 'models', f)), { recursive: true });
    await cp(src, join(out, 'models', f));
  }

  const manifest = merge(await readJson(join(ROOT, 'manifests', 'base.json')), await readJson(join(ROOT, 'manifests', `${target}.json`)));
  await writeFile(join(out, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log(`built ${target} → ${out}`);
}

for (const t of TARGETS) await buildTarget(t);

if (PACKAGE) {
  const webExt = join(ROOT, 'node_modules', '.bin', process.platform === 'win32' ? 'web-ext.cmd' : 'web-ext');
  for (const t of TARGETS) {
    execFileSync(webExt, ['build', '-s', join('dist', t), '-a', join('dist', 'packages'), '-n', `veilsight-${t}-{version}.zip`, '--overwrite-dest'], {
      cwd: ROOT,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });
  }
}
