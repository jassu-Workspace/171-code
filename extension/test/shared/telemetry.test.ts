import { afterEach, describe, expect, it } from 'vitest';
import { MAX_IMAGE_STEPS, MAX_STEPS, TelemetryHub, subscribe, type Snapshot, type StepRecord } from '../../src/shared/telemetry';

const channels: { close(): void }[] = [];
afterEach(() => {
  for (const c of channels.splice(0)) c.close();
});

const step = (n: number): StepRecord => ({
  n, at: 1_700_000_000_000 + n, origin: 'https://kyc.example', title: 'KYC',
  timings: { observe: 10, analyze: 200, redact: 30, gate: 2, server: 900 }, totalMs: 1142, modelBytes: 50_340_000, ep: { faces: 'wasm' },
  frame: { w: 1280, h: 720 }, scale: 1, detections: [{ type: 'EMAIL', source: 'rule', box: [1, 2, 3, 4] }], redactions: [],
  elements: 4, requestBytes: 70_000, imageBytes: 52_000, request: { goal: 'x' },
  sent: new Blob(['sent']), original: new Blob(['orig']),
});

const nextSnapshot = (name: string): Promise<Snapshot> =>
  new Promise((resolve) => {
    const stop = subscribe((s) => {
      stop();
      resolve(s);
    }, name);
  });

describe('TelemetryHub', () => {
  it('a dashboard that opens late gets the current snapshot on hello', async () => {
    const hub = new TelemetryHub('t-late');
    channels.push(hub);
    hub.startRun('Fill the form');
    hub.recordStep(step(1));
    hub.recordAction(1, { type: 'click', element_id: 'e1' }, 'allow', 0.8);
    const snap = await nextSnapshot('t-late');
    expect(snap.status).toMatchObject({ state: 'running', goal: 'Fill the form', steps: 1 });
    expect(snap.steps[0]).toMatchObject({ n: 1, action: { type: 'click' }, verdict: 'allow', confidence: 0.8 });
    expect(snap.steps[0]!.sent).toBeInstanceOf(Blob);
  });

  it('broadcasts every change to open dashboards', async () => {
    const hub = new TelemetryHub('t-live');
    channels.push(hub);
    const got: Snapshot[] = [];
    const stop = subscribe((s) => got.push(s), 't-live');
    channels.push({ close: stop });
    await new Promise((r) => setTimeout(r, 20));
    hub.startRun('g');
    hub.log({ tone: 'warn', text: 'Needs you: x' });
    hub.endRun({ status: 'done', summary: 'ok', steps: 0 });
    await new Promise((r) => setTimeout(r, 50));
    expect(got.at(-1)!.status.state).toBe('done');
    expect(got.at(-1)!.log.map((l) => l.text)).toContain('Needs you: x');
  });

  it(`keeps at most ${MAX_STEPS} steps and images only for the last ${MAX_IMAGE_STEPS}`, () => {
    const hub = new TelemetryHub('t-cap');
    channels.push(hub);
    hub.startRun('g');
    for (let n = 1; n <= MAX_STEPS + 5; n++) hub.recordStep(step(n));
    const s = hub.snapshot();
    expect(s.steps).toHaveLength(MAX_STEPS);
    expect(s.steps[0]!.n).toBe(6);
    expect(s.steps.filter((x) => x.sent).length).toBe(MAX_IMAGE_STEPS);
    expect(s.steps.filter((x) => x.original).length).toBe(MAX_IMAGE_STEPS);
    expect(s.steps.at(-1)!.sent).toBeDefined();
  });

  it('a new run clears the previous steps and log', () => {
    const hub = new TelemetryHub('t-reset');
    channels.push(hub);
    hub.startRun('a');
    hub.recordStep(step(1));
    hub.log({ tone: 'info', text: 'x' });
    hub.startRun('b');
    expect(hub.snapshot()).toMatchObject({ steps: [], log: [], status: { goal: 'b', steps: 0 } });
  });

  it('remembers engine info across runs', () => {
    const hub = new TelemetryHub('t-engine');
    channels.push(hub);
    hub.setEngine({ ep: { faces: 'webgpu' }, modelBytes: 50_340_000 });
    hub.startRun('a');
    expect(hub.snapshot().engine).toEqual({ ep: { faces: 'webgpu' }, modelBytes: 50_340_000 });
  });
});
