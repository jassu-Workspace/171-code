import { afterEach, describe, expect, it, vi } from 'vitest';
import { runTask, type AgentDeps, type AgentEvent, type TaskResult } from '../../src/agent/loop';
import type { ElementInfo, PageSnapshot } from '../../src/content/snapshot';
import { TokenMap } from '../../src/redact/tokens';
import type { Action, StepRequest, StepResponse } from '../../src/shared/step';
import type { SpanStage } from '../../src/worker/analyze';

const el = (id: string, over: Partial<ElementInfo> = {}): ElementInfo => ({
  id, role: 'textbox', tag: 'input', label: '', text: '', value: '', bbox: { x: 10, y: 10, w: 100, h: 20 },
  editable: true, domType: null, inputType: 'text', formHasSecret: false, ...over,
});

const SNAP: PageSnapshot = {
  url_origin: 'https://kyc.example', title: 'KYC', viewport: [1280, 720], dpr: 1, scroll: [0, 0], runs: [], opaque: [],
  elements: [
    el('e1', { label: 'Start', role: 'button', tag: 'button', editable: false, inputType: null }),
    el('e2', { label: 'Email', domType: 'EMAIL' }),
    el('e3', { label: 'Search' }),
    el('e4', { label: 'Pay now', role: 'button', tag: 'button', editable: false, inputType: null }),
  ],
};
const STAGE: SpanStage = { hits: [], faces: [], ocr: [], frame: { w: 1280, h: 720 }, timings: { faces: 1, ocr: 1, ner: 1, rules: 1 }, ep: {} };
const VAULT = { EMAIL: 'priya@example.in' };
const frame = {} as ImageBitmap;

function deps(actions: Action[], over: Partial<AgentDeps> = {}) {
  const sent: StepRequest[] = [];
  const executed: { action: Action; value?: string }[] = [];
  const d: AgentDeps = {
    snapshot: () => Promise.resolve(structuredClone(SNAP)),
    scroll: () => Promise.resolve([0, 0]),
    capture: () => Promise.resolve(frame),
    spans: () => Promise.resolve(structuredClone(STAGE)),
    rects: (s) => Promise.resolve(s.map(() => [])),
    redact: (_f, _d, _t) => Promise.resolve({ jpegB64: 'AAAA', preview: new Blob(), redactions: [], scale: 1 }),
    send: (req) => {
      sent.push(req);
      const action = actions.shift() ?? { type: 'done', message: 'out of script' };
      return Promise.resolve({ action } satisfies StepResponse);
    },
    execute: (a) => {
      const e: { action: Action; value?: string } = { action: a };
      if (a.value !== undefined) e.value = a.value;
      executed.push(e);
      return Promise.resolve({ ok: true });
    },
    navigate: () => Promise.resolve(),
    settle: () => Promise.resolve(),
    confirm: () => Promise.resolve(true),
    askUser: () => Promise.resolve(null),
    modelBytes: 1,
    ...over,
  };
  return { d, sent, executed };
}

async function drain(gen: AsyncGenerator<AgentEvent, TaskResult>): Promise<{ events: AgentEvent[]; result: TaskResult }> {
  const events: AgentEvent[] = [];
  for (;;) {
    const r = await gen.next();
    if (r.done) return { events, result: r.value };
    events.push(r.value);
  }
}

afterEach(() => vi.restoreAllMocks());

describe('runTask', () => {
  it('runs click → type vault → done, rehydrating locally and never sending the value', async () => {
    const { d, sent, executed } = deps([
      { type: 'click', element_id: 'e1' },
      { type: 'type', element_id: 'e2', text: '⟦VAULT.EMAIL⟧' },
      { type: 'done', message: 'Form filled' },
    ]);
    const { result } = await drain(runTask('Fill my email', VAULT, d, new AbortController().signal));
    expect(result).toEqual({ status: 'done', summary: 'Form filled', steps: 3 });
    expect(executed.map((e) => e.action.type)).toEqual(['click', 'type']);
    expect(executed[1]!.value).toBe('priya@example.in');
    expect(JSON.stringify(sent)).not.toContain('priya@example.in');
    expect(sent[2]!.history.map((h) => h.result)).toEqual(['ok', 'ok']);
  });

  it('loop stops when analyze fails', async () => {
    const { d, sent } = deps([], { spans: () => Promise.reject(new Error('webgpu device lost')) });
    const { result } = await drain(runTask('x', VAULT, d, new AbortController().signal));
    expect(result.status).toBe('failed');
    expect(sent).toHaveLength(0);
  });

  it('blocks when the leak gate finds raw PII, without sending', async () => {
    const leaky = structuredClone(SNAP);
    leaky.elements.push(el('e5', { label: 'Note', text: 'mail ravi@x.org now' }));
    const { d, sent } = deps([], { snapshot: () => Promise.resolve(leaky) });
    const { result, events } = await drain(runTask('x', VAULT, d, new AbortController().signal));
    expect(result.status).toBe('blocked');
    expect(sent).toHaveLength(0);
    expect(events.find((e) => e.kind === 'blocked')).toMatchObject({ leaks: [expect.objectContaining({ type: 'EMAIL' })] });
  });

  it('a declined confirmation is not executed and is reported to the server', async () => {
    const { d, sent, executed } = deps([{ type: 'click', element_id: 'e4' }, { type: 'done', message: 'stopped' }], {
      confirm: () => Promise.resolve(false),
    });
    await drain(runTask('pay', VAULT, d, new AbortController().signal));
    expect(executed).toHaveLength(0);
    expect(sent[1]!.history[0]!.result).toBe('declined by user');
  });

  it('a vault token aimed at the wrong field is not typed', async () => {
    const { d, executed, sent } = deps([{ type: 'type', element_id: 'e3', text: '⟦VAULT.EMAIL⟧' }, { type: 'done', message: 'x' }]);
    const { events } = await drain(runTask('search', VAULT, d, new AbortController().signal));
    expect(executed).toHaveLength(0);
    expect(events.some((e) => e.kind === 'needs_user')).toBe(true);
    expect(sent[1]!.history[0]!.result).toMatch(/^needs user/);
  });

  it('stops on abort', async () => {
    const ac = new AbortController();
    const { d } = deps([{ type: 'wait' }, { type: 'wait' }], { settle: () => (ac.abort(), Promise.resolve()) });
    const { result } = await drain(runTask('x', VAULT, d, ac.signal));
    expect(result.status).toBe('stopped');
  });

  it('stale frame retries once then fails closed', async () => {
    let n = 0;
    const { d, sent } = deps([], { scroll: () => Promise.resolve([0, ++n * 100]) });
    const { result } = await drain(runTask('x', VAULT, d, new AbortController().signal));
    expect(result.status).toBe('failed');
    expect(sent).toHaveLength(0);
    expect(n).toBe(2);
  });

  it('clears the token map on every exit path', async () => {
    const clear = vi.spyOn(TokenMap.prototype, 'clear');
    const { d } = deps([], { spans: () => Promise.reject(new Error('boom')) });
    await drain(runTask('x', VAULT, d, new AbortController().signal));
    expect(clear).toHaveBeenCalled();
  });

  it('gives up after the 25-step cap', async () => {
    const { d } = deps(Array.from({ length: 30 }, () => ({ type: 'scroll', direction: 'down' })));
    const { result } = await drain(runTask('x', VAULT, d, new AbortController().signal));
    expect(result).toMatchObject({ status: 'failed', steps: 25 });
  });
});
