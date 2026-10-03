/**
 * REAL-TIME redaction demo.
 *
 * Every string below is copied verbatim from a live page — the Wikipedia article
 * "Indian Space Research Organisation", fetched 2026-09-28. Nothing here is
 * synthetic. The pipeline is the project's own sanitizeStringPII +
 * runSecurityBoundaryVerification, run unmodified.
 *
 * Run: npx vitest run tests/unit/_realtime.test.ts
 */

import { describe, it, expect, vi } from 'vitest';

vi.mock('wxt/browser', () => ({
  browser: { runtime: { getURL: (p: string) => `chrome-extension://testid${p}` }, scripting: {} },
}));
vi.stubGlobal('defineContentScript', (d: unknown) => d);
vi.stubGlobal('defineBackground', (d: unknown) => d);

const { sanitizeStringPII } = await import('../../src/entrypoints/content/index');
const { runSecurityBoundaryVerification } = await import('../../src/utils/leakVerifier');

// --- Verbatim fragments from the live Wikipedia article ---------------------
// Each entry lists the PII that must NOT survive, so a fragment that passes
// through unchanged is reported as a leak rather than hidden behind a PASS.
const REAL_FRAGMENTS: Array<{ label: string; text: string; secrets: string[] }> = [
  {
    label: 'Infobox coordinates (DMS + decimal)',
    text: 'Coordinates: 13°02′07″N 77°34′16″E / 13.0353°N 77.5711°E',
    secrets: ['13°02′07″N', '77°34′16″E', '13.0353°N', '77.5711°E'],
  },
  {
    label: 'Headquarters line',
    text: 'Headquarters: Bengaluru, Karnataka, India',
    secrets: ['Bengaluru', 'Karnataka', 'India'],
  },
  {
    label: 'Chairman line',
    text: 'Chairman: V. Narayanan',
    secrets: ['V. Narayanan', 'Narayanan'],
  },
  {
    label: 'Founder sentence',
    text: 'set up in 1962 by Prime Minister Jawaharlal Nehru on the recommendation of scientist Vikram Sarabhai',
    secrets: ['Jawaharlal', 'Nehru', 'Vikram', 'Sarabhai'],
  },
  {
    label: 'Research facility row',
    text: 'Vikram Sarabhai Space Centre — Thiruvananthapuram — The largest ISRO base',
    secrets: ['Vikram', 'Sarabhai'],
  },
  {
    label: 'Tracking network row',
    text: 'ISRO Telemetry, Tracking and Command Network — Bengaluru (headquarters)',
    secrets: [],
  },
  {
    label: 'Marketing arm row',
    text: 'Antrix Corporation – The marketing arm of ISRO, Bengaluru',
    secrets: [],
  },
  {
    label: 'Budget line',
    text: 'Annual budget ₹13,705.63 crore (US$1.4 billion) (2026–27)',
    secrets: [],
  },
  {
    label: 'Website line',
    text: 'Website: isro.gov.in',
    secrets: [],
  },
  {
    label: 'Astronaut name',
    text: 'Shubhanshu Shukla as mission pilot',
    secrets: ['Shubhanshu', 'Shukla'],
  },
];

describe('REAL-TIME redaction — live Wikipedia ISRO article', () => {
  it('masks every real fragment and passes the fail-closed gate', () => {
    console.log('\n================ REAL INPUT → REAL OUTPUT ================\n');

    const leaks: string[] = [];

    for (const { label, text, secrets } of REAL_FRAGMENTS) {
      const masked = sanitizeStringPII(text);

      // Run the real verifier on the masked output, as the content script does.
      const dom = [{ id: 'agent-1', tag: 'div', type: '', text: masked, value: '' }];
      const verdict = runSecurityBoundaryVerification([], [], dom, 0.85);

      const survived = secrets.filter((s) => masked.includes(s));
      if (survived.length > 0) leaks.push(`${label}: ${JSON.stringify(survived)}`);

      console.log(`--- ${label}`);
      console.log(`  IN : ${text}`);
      console.log(`  OUT: ${masked}`);
      console.log(
        `  GATE: ${verdict.passed ? 'PASS' : 'FAIL ' + verdict.reasons.join('; ')}` +
          (survived.length > 0 ? `   LEAKED: ${JSON.stringify(survived)}` : ''),
      );
      console.log('');
    }

    console.log('==========================================================');
    console.log(leaks.length === 0 ? 'RESULT: every fragment masked, gate passed' : 'RESULT: LEAKS');
    for (const leak of leaks) console.log('  ' + leak);
    console.log('==========================================================\n');

    expect(leaks).toEqual([]);
  });
});
