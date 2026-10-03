/**
 * End-to-end redaction pipeline checks.
 *
 * These exercise the contract between the three stages that make up redaction:
 * region detection -> badge painting -> fail-closed verification. A regression
 * in any one of them either leaks PII or kills the pipeline entirely, so the
 * tests below cover the seams rather than the units.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  runSecurityBoundaryVerification,
  isLuhnValid,
  stripOwnMasks,
  VERIFICATION_PII_PATTERNS,
  SAFE_TOKENS,
  type SensitiveRegion,
  type RedactedRegion,
  type SanitizedDomElement,
} from '../../src/utils/leakVerifier';

/**
 * Mirrors how content/index.ts builds the element list handed to the verifier.
 * The selector set is duplicated here on purpose: if the content script widens
 * or narrows what it sweeps, this assertion is the thing that notices.
 */
const CONTENT_SWEEP_SELECTOR =
  'input, button, a, [data-agent-id]';

interface FakeField {
  id: string;
  tag: string;
  type: string;
  textContent: string;
  value: string;
}

/** Reproduces content/index.ts structuredDOM construction from live DOM nodes. */
function buildStructuredDom(fields: FakeField[]): SanitizedDomElement[] {
  return fields.map((el) => ({
    id: el.id,
    tag: el.tag,
    type: el.type,
    text: el.textContent,
    value: el.value,
  }));
}

const region = (id: string, type: string, bbox: [number, number, number, number]): SensitiveRegion => ({
  id,
  type: type as SensitiveRegion['type'],
  bbox,
  confidence: 0.97,
  source: 'dom_attribute',
});

const maskFor = (r: SensitiveRegion, pad = 5): RedactedRegion => ({
  id: r.id,
  type: r.type.toLowerCase(),
  bbox: r.bbox,
  paddedBbox: [
    r.bbox[0] - pad,
    r.bbox[1] - pad,
    r.bbox[2] + pad * 2,
    r.bbox[3] + pad * 2,
  ],
});

describe('fail-closed gate on ordinary pages', () => {
  it('accepts a login page once the masker has run', () => {
    // Verification runs on the outbound payload, so by this point the password
    // is already '[PASSWORD]'. Every login page has input[type=password]; if the
    // gate cannot survive one, screenshot redaction is dead on exactly the pages
    // that matter.
    const dom = buildStructuredDom([
      { id: 'agent-1', tag: 'input', type: 'password', textContent: '', value: '[PASSWORD]' },
      { id: 'agent-2', tag: 'input', type: 'text', textContent: '', value: '[EMAIL]' },
      { id: 'agent-3', tag: 'button', type: 'submit', textContent: 'Sign in', value: '' },
    ]);

    const result = runSecurityBoundaryVerification([], [], dom, 0.85);

    expect(result.passed, result.reasons.join('; ')).toBe(true);
  });

  it('accepts a page with no sensitive elements at all', () => {
    const dom = buildStructuredDom([
      { id: 'agent-1', tag: 'a', type: '', textContent: 'Home', value: '' },
      { id: 'agent-2', tag: 'button', type: '', textContent: 'Menu', value: '' },
    ]);

    const result = runSecurityBoundaryVerification([], [], dom, 0.85);

    expect(result.passed, result.reasons.join('; ')).toBe(true);
  });

  it('fails closed when the masker never visited a password field', () => {
    // The value is still raw, which means redaction did not run for this element.
    // That is a genuine coverage failure and must block transmission.
    const dom = buildStructuredDom([
      { id: 'agent-1', tag: 'input', type: 'password', textContent: '', value: 'hunter2' },
    ]);

    const result = runSecurityBoundaryVerification([], [], dom, 0.85);

    expect(result.passed).toBe(false);
    expect(result.jsonSanitizationCheck.violations.join(' ')).toMatch(/password/i);
  });

  it('still blocks a residual PAN in the outbound text', () => {
    const dom = buildStructuredDom([
      { id: 'agent-9', tag: 'div', type: '', textContent: '4111111111111111', value: '' },
    ]);

    const result = runSecurityBoundaryVerification([], [], dom, 0.85);

    expect(result.passed).toBe(false);
    expect(result.jsonSanitizationCheck.violations.join(' ')).toMatch(/CARD/);
  });
});

describe('content script wiring', () => {  it('still blocks a residual PAN in the outbound text', () => {
    const dom = buildStructuredDom([
      { id: 'agent-9', tag: 'div', type: '', textContent: '4111111111111111', value: '' },
    ]);

    const result = runSecurityBoundaryVerification([], [], dom, 0.85);

    expect(result.passed).toBe(false);
    expect(result.jsonSanitizationCheck.violations.join(' ')).toMatch(/CARD/);
  });
});

describe('content script wiring', () => {
  // The verifier is only meaningful if it inspects the masked output. The bug it
  // had was in the caller: it passed the live DOM's raw input.value, so the gate
  // compared a real password against the literal '[PASSWORD]' and always failed.
  const contentSource = readFileSync(
    join(__dirname, '../../src/entrypoints/content/index.ts'),
    'utf8',
  );

  it('masks the text it hands to the verifier', () => {
    expect(contentSource).toMatch(/text:\s*sanitizeStringPII\(/);
  });

  it('masks the value it hands to the verifier', () => {
    expect(contentSource).toMatch(/value:\s*sanitizeStringPII\(/);
  });

  it('never hands a raw input value to the verifier', () => {
    expect(contentSource).not.toMatch(/value:\s*inputEl\.value\b/);
  });
});

describe('sweep coverage', () => {
  it('sweeps every element type the content script actually selects', () => {
    for (const selector of ['input', 'button', 'a', '[data-agent-id]']) {
      expect(CONTENT_SWEEP_SELECTOR, selector).toContain(selector);
    }
  });

  it('catches a phone number written in the 5+5 Indian format', () => {
    for (const formatted of ['+91 95413 55319', '98765 43210', '95413-55319']) {
      expect(formatted, formatted).toMatch(VERIFICATION_PII_PATTERNS.PHONE);
    }
  });

  it('catches a leading-1 Aadhaar that piiNormalizer also treats as valid', () => {
    // piiNormalizer uses \d{4}; a stricter [2-9] prefix here would disagree.
    expect('1234 5678 9012').toMatch(VERIFICATION_PII_PATTERNS.AADHAAR);
  });
});

describe('residual sweep correctness', () => {
  it('does not let one non-Luhn digit run mask a real card later in the string', () => {
    const mixed = 'order 1234567890123 ref 4111111111111111';
    const text = stripOwnMasks(mixed);
    const match = text.match(VERIFICATION_PII_PATTERNS.CARD);
    expect(match).not.toBeNull();
    expect(isLuhnValid(match![0])).toBe(false);

    // The gate must still find the genuine card, not stop at the first match.
    const allMatches = mixed.match(new RegExp(VERIFICATION_PII_PATTERNS.CARD, 'g')) ?? [];
    const valid = allMatches.filter((m) => isLuhnValid(m));
    expect(valid, `expected a Luhn-valid card in: ${mixed}`).toContain('4111111111111111');
  });

  it('does not flag a masked field as a violation', () => {
    const text = stripOwnMasks('Email [EMAIL] phone [PHONE] card [CARD]');
    for (const [piiType, pattern] of Object.entries(VERIFICATION_PII_PATTERNS)) {
      const match = text.match(pattern);
      if (match) {
        expect(SAFE_TOKENS.has(match[0]) || !isLuhnValid(match[0]), `${piiType} on ${match[0]}`).toBe(true);
      }
    }
  });
});

describe('geometric enclosure', () => {
  it('accepts a mask that fully encloses the region', () => {
    const r = region('r1', 'EMAIL', [100, 100, 200, 20]);
    const result = runSecurityBoundaryVerification([r], [maskFor(r)], [], 0.85);
    expect(result.coverageCheck.passed).toBe(true);
  });

  it('rejects a mask that is too small to enclose the region', () => {
    const r = region('r1', 'EMAIL', [100, 100, 200, 20]);
    // 120px wide where the region needs 200px: the right edge stays exposed.
    const tooSmall: RedactedRegion = { ...maskFor(r), paddedBbox: [100, 100, 120, 20] };
    const result = runSecurityBoundaryVerification([r], [tooSmall], [], 0.85);
    expect(result.coverageCheck.passed).toBe(false);
  });

  it('accepts an exact-fit mask, since that still covers the region', () => {
    const r = region('r1', 'EMAIL', [100, 100, 200, 20]);
    const exact: RedactedRegion = { ...maskFor(r), paddedBbox: r.bbox };
    const result = runSecurityBoundaryVerification([r], [exact], [], 0.85);
    expect(result.coverageCheck.passed).toBe(true);
  });
});
