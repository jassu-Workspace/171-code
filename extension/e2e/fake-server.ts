import { createServer, type Server } from 'node:http';
import type { Action, StepRequest } from '../src/shared/step';

export type Script = (req: StepRequest, i: number) => Action;

export type FakeServer = {
  url: string;
  /** Every request body exactly as received (raw string) and parsed. */
  bodies: string[];
  requests: StepRequest[];
  script: Script;
  close(): Promise<void>;
};

/** Stand-in planner: records what the extension sends, replies with scripted actions. */
export async function startFakeServer(port: number): Promise<FakeServer> {
  const state: FakeServer = {
    url: `http://localhost:${port}`,
    bodies: [],
    requests: [],
    script: () => ({ type: 'done', message: 'nothing scripted' }),
    close: () => new Promise<void>((r) => server.close(() => r())),
  };
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization,content-type', 'Access-Control-Allow-Methods': 'POST' };
  const server: Server = createServer((req, res) => {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, cors).end();
      return;
    }
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => chunks.push(c));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      state.bodies.push(raw);
      const parsed = JSON.parse(raw) as StepRequest;
      state.requests.push(parsed);
      if (process.env.E2E_DEBUG) console.log('[fake-server]', JSON.stringify({ step: parsed.step, vp: parsed.page.viewport, title: parsed.page.title, n: parsed.elements.length, els: parsed.elements.map((e) => [e.id, e.role, e.label, e.bbox]), hist: parsed.history.map((h) => h.result), red: parsed.redactions.map((r) => [r.token, r.bbox]) }).slice(0, 3000));
      const action = state.script(parsed, state.requests.length - 1);
      res.writeHead(200, { ...cors, 'Content-Type': 'application/json' }).end(JSON.stringify({ action, reasoning: 'scripted', confidence: 1 }));
    });
  });
  await new Promise<void>((r) => server.listen(port, '127.0.0.1', () => r()));
  return state;
}

/** Element id whose label/text matches, or undefined (off-screen). */
export function findId(req: StepRequest, label: RegExp): string | undefined {
  return req.elements.find((x) => label.test(x.label) || label.test(x.text))?.id;
}

/** Element id whose label matches, from the request the server just got. */
export function idFor(req: StepRequest, label: RegExp): string {
  const e = req.elements.find((x) => label.test(x.label) || label.test(x.text));
  if (!e) throw new Error(`no element matching ${label} in ${req.elements.map((x) => x.label).join(' | ')}`);
  return e.id;
}
