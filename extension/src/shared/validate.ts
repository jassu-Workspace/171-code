import type { ErrorObject } from 'ajv';
import type { StepRequest, StepResponse } from './step';
// Precompiled by scripts/gen-validators.mjs: MV3 CSP forbids the `new Function` ajv uses at runtime.
import { validateStepRequest as requestFn, validateStepResponse as responseFn } from './step.validators.js';

export class ContractError extends Error {
  constructor(readonly errors: readonly ErrorObject[]) {
    super(`contract violation: ${errors.map((e) => `${e.instancePath || '/'} ${e.message ?? ''}`).join('; ')}`);
    this.name = 'ContractError';
  }
}

type Fn = ((x: unknown) => boolean) & { errors?: ErrorObject[] | null };

function check<T>(fn: Fn, x: unknown): T {
  if (fn(x)) return x as T;
  throw new ContractError(fn.errors ?? []);
}

export const validateStepRequest = (x: unknown): StepRequest => check<StepRequest>(requestFn, x);
export const validateStepResponse = (x: unknown): StepResponse => check<StepResponse>(responseFn, x);
