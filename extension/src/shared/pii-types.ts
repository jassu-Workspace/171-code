import type { PiiType as SchemaPiiType, VaultKey as SchemaVaultKey } from './step';

export type PiiType = SchemaPiiType;
/** Vault key without the `VAULT.` prefix, e.g. `EMAIL`. */
export type VaultKey = SchemaVaultKey extends `VAULT.${infer K}` ? K : never;

export const PII_TYPES = [
  'PERSON', 'EMAIL', 'PHONE', 'AADHAAR', 'PAN', 'CARD', 'CVV', 'CARD_EXPIRY', 'IFSC', 'UPI',
  'BANK_ACCOUNT', 'IP', 'DOB', 'ADDRESS', 'PINCODE', 'PASSWORD', 'OTP', 'FACE', 'OTHER',
] as const satisfies readonly PiiType[];

export const VAULT_KEYS = [
  'NAME', 'EMAIL', 'PHONE', 'DOB', 'ADDRESS', 'PINCODE', 'PAN', 'AADHAAR',
] as const satisfies readonly VaultKey[];

/** PII type each vault key holds. */
export const VAULT_TYPE: Record<VaultKey, PiiType> = {
  NAME: 'PERSON', EMAIL: 'EMAIL', PHONE: 'PHONE', DOB: 'DOB', ADDRESS: 'ADDRESS',
  PINCODE: 'PINCODE', PAN: 'PAN', AADHAAR: 'AADHAAR',
};
