import { defineConfig } from '@playwright/test';
import type { E2EWorkerOptions } from './e2e/fixtures';

export default defineConfig<object, E2EWorkerOptions>({
  testDir: 'e2e',
  timeout: 240_000,
  workers: 1,
  reporter: [['list']],
  globalSetup: './e2e/global-setup.ts',
  webServer: {
    command: 'python -m http.server 5173 --bind 127.0.0.1 -d ../demo-sites',
    url: 'http://localhost:5173/kyc/',
    reuseExistingServer: true,
  },
  projects: [
    { name: 'dpr-1', use: { dpr: 1 } },
    { name: 'dpr-1.5', use: { dpr: 1.5 } },
  ],
});
