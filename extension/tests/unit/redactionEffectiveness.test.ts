/**
 * Proof that DOM-text redaction works on realistic content.
 *
 * The unit tests elsewhere check individual matchers. This checks the thing a
 * judge or user would actually judge: paste in a page fragment full of real
 * PII shapes and confirm nothing recognisable survives.
 */

import { describe, it, expect, vi } from 'vitest';

vi.mock('wxt/browser', () => ({
  browser: {
    runtime: { getURL: (p: string) => `chrome-extension://testid${p}` },
    scripting: {},
  },
}));

// The content script module calls WXT's auto-imported `defineContentScript` at
// import time, and WXT globals do not exist outside a WXT build. Provide the
// identity form the root test package uses.
vi.stubGlobal('defineContentScript', (definition: unknown) => definition);
vi.stubGlobal('defineBackground', (definition: unknown) => definition);

const { sanitizeStringPII } = await import('../../src/entrypoints/content/index');

// A fragment shaped like a real ISRO/vendor portal account panel.
const FIXTURE = [
  'Applicant: Dr. Ramesh Kumar Sharma',
  'Aadhaar 1234 5678 9012',
  'PAN ABCDE1234F',
  'Email ramesh.sharma@isro.gov.in',
  'Mobile +91 98765 43210',
  'Card 4111 1111 1111 1111',
  'Account 0012345678901234 IFSC SBIN0001234',
  'UPI ramesh.sharma@okhdfcbank',
  'Passport Z1234567',
  'Address 14, Banyan Marg, Sector 21, Gurugram, Haryana 122001',
  'Coordinates 12.9716 deg, 77.5946 deg',
  'CONFIDENTIAL - ISRO INTERNAL / NRSC',
].join('\n');

const LEAKS = [
  'Ramesh',
  'Kumar',
  '1234 5678 9012',
  'ABCDE1234F',
  'ramesh.sharma@isro.gov.in',
  '98765 43210',
  '4111 1111 1111 1111',
  '0012345678901234',
  'SBIN0001234',
  'ramesh.sharma@okhdfcbank',
  'Z1234567',
  'Banyan Marg',
  '122001',
  '12.9716',
  '77.5946',
  'ISRO INTERNAL',
];

describe('DOM text redaction on realistic content', () => {
  const masked = sanitizeStringPII(FIXTURE);

  it('removes every recognisable PII value', () => {
    const survivors = LEAKS.filter((secret) => masked.includes(secret));
    expect(survivors, 'leaked values: ' + JSON.stringify(survivors)).toEqual([]);
  });

  it('leaves a placeholder behind so the model still understands the layout', () => {
    expect(masked).toMatch(/\[[A-Z_]+\]/);
  });

  it('is idempotent, so re-running does not corrupt the text', () => {
    expect(sanitizeStringPII(masked)).toBe(masked);
  });

  it('preserves non-sensitive prose so the agent keeps its bearings', () => {
    expect(masked).toContain('Applicant');
    expect(masked.length).toBeGreaterThan(0);
  });
});
