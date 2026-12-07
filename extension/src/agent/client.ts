import type { StepRequest, StepResponse } from '../shared/step';
import { validateStepResponse } from '../shared/validate';

export type ServerConfig = { serverUrl: string; apiKey: string };

export class ServerError extends Error {
  override name = 'ServerError';
  constructor(
    message: string,
    readonly status: number | null,
  ) {
    super(message);
  }
}

const TIMEOUT_MS = 25_000;

/** POST one step. Throws ServerError on transport/HTTP failure and ContractError on a malformed reply. */
/** Base URL without trailing slashes or a pasted endpoint path (/v1/step, /healthz). */
export const serverBase = (raw: string): string => raw.trim().replace(/\/+$/, '').replace(/\/(v1\/step|healthz)$/, '').replace(/\/+$/, '');

export async function postStep(cfg: ServerConfig, req: StepRequest, signal: AbortSignal, timeoutMs = TIMEOUT_MS): Promise<StepResponse> {
  let res: Response;
  try {
    res = await fetch(`${serverBase(cfg.serverUrl)}/v1/step`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${cfg.apiKey}` },
      body: JSON.stringify(req),
      signal: AbortSignal.any([signal, AbortSignal.timeout(timeoutMs)]),
      credentials: 'omit',
      cache: 'no-store',
      referrerPolicy: 'no-referrer',
    });
  } catch (e) {
    if (signal.aborted) throw e;
    throw new ServerError(`planner unreachable: ${e instanceof Error ? e.name : 'error'}`, null);
  }
  if (!res.ok) throw new ServerError(`planner returned HTTP ${res.status}`, res.status);
  return validateStepResponse(await res.json());
}
