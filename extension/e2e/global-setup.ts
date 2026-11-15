import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

/** Build dist/ with test hooks (panel.html?tab=<id>) before the suite. */
export default function globalSetup(): void {
  execFileSync(process.execPath, [join(import.meta.dirname, '..', 'scripts', 'build.mjs')], {
    stdio: 'inherit',
    env: { ...process.env, VEILSIGHT_E2E: '1' },
  });
}
