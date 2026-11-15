import { describe, expect, it } from 'vitest';
import { findVaultSpans } from '../../src/pii/vault';

const vault = { NAME: 'Priya Sharma', PHONE: '9876543210', EMAIL: 'Priya.Sharma@example.in', PINCODE: '560001' };
const found = (t: string) => findVaultSpans(t, vault).map((s) => [s.type, t.slice(s.start, s.end)]);

describe('findVaultSpans', () => {
  it('finds the user\'s own name with no surrounding context', () => {
    expect(found('Priya Sharma')).toEqual([['PERSON', 'Priya Sharma']]);
  });
  it('is case- and whitespace-insensitive', () => {
    expect(found('hello PRIYA   sharma!')).toEqual([['PERSON', 'PRIYA   sharma']]);
    expect(found('mail priya.sharma@EXAMPLE.in')).toEqual([['EMAIL', 'priya.sharma@EXAMPLE.in']]);
  });
  it('matches numeric values whatever the separators', () => {
    expect(found('call +91 98765-43210')).toEqual([['PHONE', '98765-43210']]);
    expect(found('pin 560 001')).toEqual([['PINCODE', '560 001']]);
  });
  it('does not match inside longer numbers or words', () => {
    expect(found('id 198765432101')).toEqual([]);
    expect(found('Priya Sharmaji')).toEqual([]);
  });
  it('ignores empty or very short vault values', () => {
    expect(findVaultSpans('a b c', { NAME: 'a', EMAIL: '' })).toEqual([]);
  });
});
