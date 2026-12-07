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
  url_origin: 'https://kyc.example', title: 'KYC', viewport: [1280, 720], dpr: 1, scroll: [0, 0], state: { scroll: [0, 0], epoch: 0, zoom: [1, 0, 0] },  runs: [], opaque: [],
  elements: [
    el('e1', { label: 'Start', role: 'button', tag: 'button', editable: false, inputType: null }),
    el('e2', { label: 'Email', domType: 'EMAIL' }),
    el('e3', { label: 'Search' }),
    el('e4', { label: 'Pay now', role: 'button', tag: 'button', editable: false, inputType: null }),
  ],
};
const STAGE: SpanStage = { hits: [], faces: [], ocr: [], unread: [], frame: { w: 1280, h: 720 }, timings: { faces: 1, ocr: 1, ner: 1, rules: 1 }, ep: {} };
const VAULT = { EMAIL: 'priya@example.in' };
const frame = {} as ImageBitmap;

function deps(actions: Action[], over: Partial<AgentDeps> = {}) {
  const sent: StepRequest[] = [];
  const executed: { action: Action; value?: string }[] = [];
  const d: AgentDeps = {
    snapshot: () => Promise.resolve(structuredClone(SNAP)),
    frameState: () => Promise.resolve({ scroll: [0, 0], epoch: 0, zoom: [1, 0, 0] }),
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
    const { d, sent } = deps([], { frameState: () => Promise.resolve({ scroll: [0, 0], epoch: ++n, zoom: [1, 0, 0] }) });
    const { result } = await drain(runTask('x', VAULT, d, new AbortController().signal));
    expect(result.status).toBe('failed');
    expect(sent).toHaveLength(0);
    expect(n).toBe(2);
  });

  it('fails closed when the page is pinch-zoomed (C4)', async () => {
    const zoomed = { scroll: [0, 0] as [number, number], epoch: 0, zoom: [1.5, 0, 0] as [number, number, number] };
    const snap = { ...structuredClone(SNAP), state: zoomed };
    const { d, sent } = deps([], { snapshot: () => Promise.resolve(snap), frameState: () => Promise.resolve(zoomed) });
    const { result } = await drain(runTask('x', VAULT, d, new AbortController().signal));
    expect(result).toMatchObject({ status: 'failed' });
    expect(result.summary).toMatch(/zoom/);
    expect(sent).toHaveLength(0);
  });

  it('fails closed when text moved before its boxes were measured (C3)', async () => {
    const stage = structuredClone(STAGE);
    stage.hits.push({ start: 0, end: 5, type: 'PHONE', score: 1, source: 'rule', sourceKind: 'run', sourceId: 'r1', field: 'text', value: '98765' });
    const { d, sent } = deps([], { spans: () => Promise.resolve(stage), rects: () => Promise.reject(new Error('StaleError: run r1 changed')) });
    const { result } = await drain(runTask('x', VAULT, d, new AbortController().signal));
    expect(result.status).toBe('failed');
    expect(sent).toHaveLength(0);
  });

  it('fails closed when the capture is not of the target tab (C1)', async () => {
    const { d, sent } = deps([], { capture: () => Promise.reject(new Error('target tab is no longer the visible tab')) });
    const { result } = await drain(runTask('x', VAULT, d, new AbortController().signal));
    expect(result.status).toBe('failed');
    expect(sent).toHaveLength(0);
  });

  it('asks before the first vault fill per key on an origin, then remembers (I9)', async () => {
    const asked: string[] = [];
    const { d, executed } = deps(
      [
        { type: 'type', element_id: 'e2', text: '⟦VAULT.EMAIL⟧' },
        { type: 'type', element_id: 'e2', text: '⟦VAULT.EMAIL⟧' },
        { type: 'done', message: 'ok' },
      ],
      { confirm: (reason) => (asked.push(reason), Promise.resolve(true)) },
    );
    await drain(runTask('fill', VAULT, d, new AbortController().signal));
    expect(asked).toHaveLength(1);
    expect(asked[0]).toMatch(/EMAIL.*kyc\.example/);
    expect(executed).toHaveLength(2);
  });

  it('a declined vault fill is not typed (I9)', async () => {
    const { d, executed, sent } = deps([{ type: 'type', element_id: 'e2', text: '⟦VAULT.EMAIL⟧' }, { type: 'done', message: 'x' }], {
      confirm: () => Promise.resolve(false),
    });
    await drain(runTask('fill', VAULT, d, new AbortController().signal));
    expect(executed).toHaveLength(0);
    expect(sent[1]!.history[0]!.result).toBe('declined by user');
  });

  it('step events carry what the dashboard shows (detections, sizes, images, confidence)', async () => {
    const stage = structuredClone(STAGE);
    stage.faces.push({ x: 10, y: 20, w: 30, h: 40, score: 0.9 });
    const original = new Blob(['local']);
    const { d } = deps([{ type: 'done', message: 'ok' }], {
      spans: () => Promise.resolve(stage),
      redact: () => Promise.resolve({ jpegB64: 'AAAA', preview: new Blob(['sent']), original, redactions: [], scale: 0.5 }),
      send: () => Promise.resolve({ action: { type: 'done', message: 'ok' }, confidence: 0.77 }),
    });
    const { events } = await drain(runTask('x', VAULT, d, new AbortController().signal));
    const st = events.find((e) => e.kind === 'step');
    expect(st).toMatchObject({
      kind: 'step', n: 1, original, scale: 0.5, frame: { w: 1280, h: 720 },
      detections: expect.arrayContaining([{ type: 'FACE', source: 'face', box: [10, 20, 30, 40] }]) as unknown,
    });
    expect(st && st.kind === 'step' && st.requestBytes).toBeGreaterThan(100);
    expect(st && st.kind === 'step' && st.imageBytes).toBe(3);
    expect(events.find((e) => e.kind === 'action')).toMatchObject({ confidence: 0.77 });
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

  describe('long-task resilience', () => {
    const flaky = (n: number, e: Error) => {
      let left = n;
      return () => (left-- > 0 ? Promise.reject(e) : Promise.resolve(undefined));
    };

    it('retries the observe phase when the page is mid-navigation', async () => {
      const fail = flaky(2, new Error('Could not establish connection. Receiving end does not exist.'));
      const { d } = deps([{ type: 'done', message: 'ok' }], {
        snapshot: async () => {
          await fail();
          return structuredClone(SNAP);
        },
      });
      const { events, result } = await drain(runTask('go', VAULT, d, new AbortController().signal));
      expect(result.status).toBe('done');
      expect(events.filter((e) => e.kind === 'notice')).toHaveLength(2);
    });

    it('gives up after 3 failed observations in a row', async () => {
      const { d } = deps([], { snapshot: () => Promise.reject(new Error('tab gone')) });
      const { result } = await drain(runTask('go', VAULT, d, new AbortController().signal));
      expect(result).toMatchObject({ status: 'failed' });
      expect(result.summary).toMatch(/tab gone/);
    });

    it('retries a planner timeout or 5xx, but not a 4xx', async () => {
      const mk = (status: number | null) => {
        const err = Object.assign(new Error('planner'), { name: 'ServerError', status });
        let n = 0;
        return (_req: StepRequest) => (n++ === 0 ? Promise.reject(err) : Promise.resolve({ action: { type: 'done', message: 'ok' } } as StepResponse));
      };
      for (const status of [503, null]) {
        const { d } = deps([], { send: mk(status) });
        expect((await drain(runTask('go', VAULT, d, new AbortController().signal))).result.status).toBe('done');
      }
      const { d } = deps([], { send: mk(401) });
      expect((await drain(runTask('go', VAULT, d, new AbortController().signal))).result.status).toBe('failed');
    });

    it('records a throwing execute (click that navigated away) in history and keeps going', async () => {
      let first = true;
      const { d, sent } = deps([{ type: 'click', element_id: 'e1' }, { type: 'done', message: 'ok' }], {
        execute: () => {
          if (first) {
            first = false;
            return Promise.reject(new Error('message channel closed before a response was received'));
          }
          return Promise.resolve({ ok: true });
        },
      });
      const { result } = await drain(runTask('go', VAULT, d, new AbortController().signal));
      expect(result.status).toBe('done');
      expect(sent[1]!.history[0]!.result).toMatch(/^error: .*message channel closed/);
    });

    it('stops a planner that repeats the same action 5 times with no progress', async () => {
      const same: Action[] = Array.from({ length: 10 }, () => ({ type: 'click', element_id: 'e1' }));
      const { d } = deps(same);
      const { result } = await drain(runTask('go', VAULT, d, new AbortController().signal));
      expect(result.status).toBe('failed');
      expect(result.summary).toMatch(/repeat/);
    });
  });
});
