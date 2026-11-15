import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ContractError, validateStepRequest, validateStepResponse } from '../../src/shared/validate';

const root = join(import.meta.dirname, '../../../shared/fixtures');
const load = (dir: string) =>
  readdirSync(join(root, dir)).map((f) => [f, JSON.parse(readFileSync(join(root, dir, f), 'utf8')) as unknown] as const);
const validatorFor = (name: string) => (name.includes('response') ? validateStepResponse : validateStepRequest);

describe('shared contract', () => {
  it.each(load('valid'))('accepts %s', (name, json) => {
    expect(() => validatorFor(name)(json)).not.toThrow();
  });
  it.each(load('invalid'))('rejects %s', (name, json) => {
    expect(() => validatorFor(name)(json)).toThrow(ContractError);
  });
});
