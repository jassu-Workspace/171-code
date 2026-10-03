import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
process.env.SECRET_PASSWORD = process.env.SECRET_PASSWORD || 'test-secret';
process.env.GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'test-key';

let checkFirewallViolations: typeof import('../src/index.ts').checkFirewallViolations;
let isValidPaymentCard: typeof import('../src/index.ts').isValidPaymentCard;

before(async () => {
  const mod = await import('../src/index.ts');
  checkFirewallViolations = mod.checkFirewallViolations;
  isValidPaymentCard = mod.isValidPaymentCard;
});

describe('Zero-Trust Security Firewall Gate — CARD & Array False-Positive Resistance', () => {
  it('does NOT reject space-separated numbers or custom testcase arrays', () => {
    const arrayInput1 = '3 0 1 2 3 4 5 6 7 8 9 0 0';
    const arrayInput2 = '3 3 2 1 2 3 3 3 1 2 3 5 3 1 2 3 4 5';
    const customInput = '[agent-11] <textarea> value="3 0 1 2 4 5 6 7 8 9 0 1 2 3"';  

    assert.equal(checkFirewallViolations(arrayInput1), null);
    assert.equal(checkFirewallViolations(arrayInput2), null);
    assert.equal(checkFirewallViolations(customInput), null);
  });

  it('rejects genuine unmasked credit cards', () => {
    const visa = 'Payment with card 4111 1111 1111 1111 on checkout';
    const amex = 'Card: 3782 822463 10005';
    const mc = 'Mastercard 5555-5555-5555-4444';

    assert.match(checkFirewallViolations(visa) || '', /CARD detected/);
    assert.match(checkFirewallViolations(amex) || '', /CARD detected/);
    assert.match(checkFirewallViolations(mc) || '', /CARD detected/);
  });

  it('permits already redacted placeholders', () => {
    const masked = 'Payment via [CARD] confirmed with [PHONE]';
    assert.equal(checkFirewallViolations(masked), null);
  });
});
