import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ServerError, postStep } from '../../src/agent/client';
import type { StepRequest } from '../../src/shared/step';
import { ContractError } from '../../src/shared/validate';

const req = JSON.parse(readFileSync(join(import.meta.dirname, '../../../shared/fixtures/valid/step_request_full.json'), 'utf8')) as StepRequest;
const cfg = { serverUrl: 'https://planner.example', apiKey: 'k' };

afterEach(() => vi.unstubAllGlobals());

describe('postStep', () => {
  it('sends a bearer-authenticated JSON POST and validates the reply', async () => {
    const fetchMock = vi.fn((_u: string, _i: RequestInit) => Promise.resolve(new Response('{"action":{"type":"click","element_id":"e9"}}', { status: 200 })));
    vi.stubGlobal('fetch', fetchMock);
    const r = await postStep(cfg, req, new AbortController().signal);
    expect(r.action.element_id).toBe('e9');
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://planner.example/v1/step');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer k');
  });

  it.each(['https://planner.example/v1/step', 'https://planner.example/v1/step/', 'https://planner.example/healthz', 'https://planner.example//'])(
    'a pasted endpoint URL (%s) still posts to /v1/step once',
    async (serverUrl) => {
      const fetchMock = vi.fn((_u: string, _i: RequestInit) => Promise.resolve(new Response('{"action":{"type":"click","element_id":"e9"}}', { status: 200 })));
      vi.stubGlobal('fetch', fetchMock);
      await postStep({ serverUrl, apiKey: 'k' }, req, new AbortController().signal);
      expect(fetchMock.mock.calls[0]![0]).toBe('https://planner.example/v1/step');
    },
  );

  it('non-2xx → ServerError with status', async () => {
    vi.stubGlobal('fetch', () => Promise.resolve(new Response('{}', { status: 503 })));
    await expect(postStep(cfg, req, new AbortController().signal)).rejects.toMatchObject({ name: 'ServerError', status: 503 });
  });

  it('timeout → ServerError', async () => {
    vi.stubGlobal('fetch', (_u: string, i: RequestInit) => new Promise((_r, rej) => i.signal?.addEventListener('abort', () => rej(new DOMException('aborted', 'AbortError')))));
    await expect(postStep(cfg, req, new AbortController().signal, 30)).rejects.toBeInstanceOf(ServerError);
  });

  it('invalid body → ContractError', async () => {
    vi.stubGlobal('fetch', () => Promise.resolve(new Response('{"action":{"type":"hover"}}', { status: 200 })));
    await expect(postStep(cfg, req, new AbortController().signal)).rejects.toBeInstanceOf(ContractError);
  });
});
