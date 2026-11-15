import Ajv2020, { type ErrorObject, type ValidateFunction } from 'ajv/dist/2020';
import schema from '../../../shared/step.schema.json';
import type { StepRequest, StepResponse } from './step';

export class ContractError extends Error {
  constructor(readonly errors: readonly ErrorObject[]) {
    super(`contract violation: ${errors.map((e) => `${e.instancePath || '/'} ${e.message ?? ''}`).join('; ')}`);
    this.name = 'ContractError';
  }
}

const ajv = new Ajv2020({ strict: true, allErrors: false });
ajv.addSchema(schema);
const get = <T>(def: string): ValidateFunction<T> => {
  const fn = ajv.getSchema<T>(`${schema.$id}#/$defs/${def}`);
  if (!fn) throw new Error(`schema def missing: ${def}`);
  return fn;
};
const requestFn = get<StepRequest>('StepRequest');
const responseFn = get<StepResponse>('StepResponse');

function check<T>(fn: ValidateFunction<T>, x: unknown): T {
  if (fn(x)) return x;
  throw new ContractError(fn.errors ?? []);
}

export const validateStepRequest = (x: unknown): StepRequest => check(requestFn, x);
export const validateStepResponse = (x: unknown): StepResponse => check(responseFn, x);
