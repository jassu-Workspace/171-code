import { describe, expect, it } from 'vitest';
import { TokenMap } from '../../src/redact/tokens';

const vault = { EMAIL: 'priya@example.in', PHONE: '9876543210', NAME: 'Priya Sharma' };

describe('TokenMap', () => {
  it('gives a stable token for a repeated value', () => {
    const t = new TokenMap({});
    const a = t.tokenFor('ravi@x.org', 'EMAIL', 'e1');
    expect(t.tokenFor('ravi@x.org', 'EMAIL', 'e7')).toBe(a);
    expect(a).toBe('⟦EMAIL_1⟧');
    expect([...t.resolve(a)!.sourceIds]).toEqual(['e1', 'e7']);
  });

  it('normalizes case and whitespace for emails', () => {
    const t = new TokenMap({});
    expect(t.tokenFor('A@B.com', 'EMAIL', 'e1')).toBe(t.tokenFor(' a@b.com ', 'EMAIL', 'e2'));
  });

  it('normalizes formatted numbers', () => {
    const t = new TokenMap({});
    expect(t.tokenFor('98765 43210', 'PHONE', 'e1')).toBe(t.tokenFor('+91-98765-43210', 'PHONE', 'e2'));
  });

  it('maps a value equal to a vault value to the vault token', () => {
    const t = new TokenMap(vault);
    expect(t.tokenFor('PRIYA@example.in', 'EMAIL', 'e1')).toBe('⟦VAULT.EMAIL⟧');
    expect(t.tokenFor('+91 98765 43210', 'PHONE', 'e2')).toBe('⟦VAULT.PHONE⟧');
    expect(t.tokenFor('priya  sharma', 'PERSON', 'e3')).toBe('⟦VAULT.NAME⟧');
    expect(t.resolve('⟦VAULT.EMAIL⟧')?.value).toBe('priya@example.in');
  });

  it('keeps counters independent per type', () => {
    const t = new TokenMap({});
    expect(t.tokenFor('a@b.co', 'EMAIL', 'e1')).toBe('⟦EMAIL_1⟧');
    expect(t.tokenFor('98765 43210', 'PHONE', 'e1')).toBe('⟦PHONE_1⟧');
    expect(t.tokenFor('c@d.co', 'EMAIL', 'e1')).toBe('⟦EMAIL_2⟧');
  });

  it('resolves with or without brackets and rejects unknown tokens', () => {
    const t = new TokenMap({});
    t.tokenFor('a@b.co', 'EMAIL', 'e1');
    expect(t.resolve('EMAIL_1')?.value).toBe('a@b.co');
    expect(t.resolve('⟦EMAIL_9⟧')).toBeUndefined();
  });

  it('secrets() lists detected and vault values; clear() empties it', () => {
    const t = new TokenMap(vault);
    t.tokenFor('ravi@x.org', 'EMAIL', 'e1');
    expect(t.secrets()).toEqual(expect.arrayContaining(['ravi@x.org', 'priya@example.in', '9876543210', 'Priya Sharma']));
    t.clear();
    expect(t.secrets()).toEqual([]);
  });

  it('NER-only guesses are redacted but are not leak-gate secrets', () => {
    const t = new TokenMap({});
    expect(t.tokenFor('Aadhaar', 'PERSON', 'r1', 'ner')).toBe('⟦PERSON_1⟧');
    t.tokenFor('ravi@x.org', 'EMAIL', 'e1', 'rule');
    expect(t.secrets()).toEqual(['ravi@x.org']);
    // A later strong detection of the same value upgrades it.
    t.tokenFor('Aadhaar', 'PERSON', 'e2', 'dom');
    expect(t.secrets()).toContain('Aadhaar');
  });
});
