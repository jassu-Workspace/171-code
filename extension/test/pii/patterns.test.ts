import { describe, expect, it } from 'vitest';
import { findPatternPii } from '../../src/pii/patterns';
import { luhn, verhoeff, verhoeffCheckDigit } from '../../src/pii/validators';
import type { PiiType } from '../../src/shared/pii-types';

const aadhaarBase = '23456789012';
const validAadhaar = aadhaarBase + String(verhoeffCheckDigit(aadhaarBase));
const invalidAadhaar = aadhaarBase + String((verhoeffCheckDigit(aadhaarBase) + 1) % 10);
const fmt = (d: string) => `${d.slice(0, 4)} ${d.slice(4, 8)} ${d.slice(8)}`;

const found = (text: string) => findPatternPii(text).map((s) => [s.type, text.slice(s.start, s.end)] as const);

describe('validators', () => {
  it('luhn', () => {
    expect(luhn('4111111111111111')).toBe(true);
    expect(luhn('4111111111111112')).toBe(false);
  });
  it('verhoeff', () => {
    expect(verhoeff(validAadhaar)).toBe(true);
    expect(verhoeff(invalidAadhaar)).toBe(false);
  });
});

describe('findPatternPii positives', () => {
  it.each<[string, PiiType, string]>([
    [`Aadhaar ${fmt(validAadhaar)}`, 'AADHAAR', fmt(validAadhaar)],
    ['card 4111 1111 1111 1111 ok', 'CARD', '4111 1111 1111 1111'],
    ['PAN: ABCPE1234F', 'PAN', 'ABCPE1234F'],
    ['call 98765-43210 now', 'PHONE', '98765-43210'],
    ['ph +91 98765 43210', 'PHONE', '+91 98765 43210'],
    ['intl +14155552671', 'PHONE', '+14155552671'],
    ['cvv: 123', 'CVV', '123'],
    ['Card valid thru 08/29', 'CARD_EXPIRY', '08/29'],
    ['mail me at priya.sharma@example.co.in.', 'EMAIL', 'priya.sharma@example.co.in'],
    ['<a href="mailto:a@b.co">', 'EMAIL', 'a@b.co'],
    ['pay to priya@okhdfc', 'UPI', 'priya@okhdfc'],
    ['advance to priya.design@okaxis.', 'UPI', 'priya.design@okaxis'],
    ['IFSC HDFC0001234', 'IFSC', 'HDFC0001234'],
    ['server 192.168.1.20.', 'IP', '192.168.1.20'],
    ['DOB: 14/02/1999', 'DOB', '14/02/1999'],
    ['Pincode 560 001', 'PINCODE', '560 001'],
    ['A/c No. 012345678901', 'BANK_ACCOUNT', '012345678901'],
    ['Deliver to Priya Sharma, 560001', 'PINCODE', '560001'],
  ])('%s → %s', (text, type, value) => {
    expect(found(text)).toContainEqual([type, value]);
  });
});

describe('findPatternPii negatives', () => {
  it.each([
    `Order #${fmt(invalidAadhaar)}`,
    '4111 1111 1111 1112',
    'ABCDE1234F',
    '123',
    'total 560001 items',
    'version 1.2.3',
    'born to run',
  ])('%s → nothing', (text) => {
    expect(found(text)).toEqual([]);
  });
});

it('overlapping matches keep the longest span', () => {
  const r = found('Card 4111 1111 1111 1111');
  expect(r).toEqual([['CARD', '4111 1111 1111 1111']]);
});
