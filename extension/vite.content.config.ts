import { defineConfig } from 'vite';

/** Content script: one classic IIFE file (scripting.executeScript({ files }) cannot load ES modules). */
export default defineConfig({
  publicDir: false,
  build: {
    emptyOutDir: false,
    target: 'es2022',
    lib: { entry: 'src/content/index.ts', formats: ['iife'], name: 'VeilSightContent', fileName: () => 'content.js' },
    rollupOptions: { output: { extend: true } },
  },
});
