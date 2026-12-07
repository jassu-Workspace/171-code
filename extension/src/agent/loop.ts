import type { ExecResult, ResolvedAction } from '../content/execute';
import type { FrameState, PageSnapshot } from '../content/snapshot';
import { StepTimer, type StepMetrics } from '../metrics/metrics';
import { MAX_STEPS, checkAction, type Verdict } from '../policy/policy';
import { rehydrate } from '../policy/rehydrate';
import { findLeaks, type LeakHit } from '../redact/leak-gate';
import { buildStepRequest } from '../redact/payload';
import { TokenMap, type Vault } from '../redact/tokens';
import type { Box } from '../shared/geometry';
import type { Action, HistoryEntry, Redaction, StepRequest, StepResponse } from '../shared/step';
import type { DetectionSummary } from '../shared/telemetry';
import { cssToFrame, toDetections, type Detection, type SpanStage } from '../worker/analyze';

/** `original`: the local unredacted capture at the same size, for on-device inspection only. */
export type Redacted = { jpegB64: string; preview: Blob; redactions: Redaction[]; scale: number; original?: Blob };

/** Everything the loop touches outside itself. The panel wires the real ones; tests fake them. */
export type AgentDeps = {
  snapshot(): Promise<PageSnapshot>;
  /** Scroll, DOM-mutation epoch and pinch-zoom of the target page right now. */
  frameState(): Promise<FrameState>;
  capture(): Promise<ImageBitmap>;
  /** Worker analysis. Must not consume `frame` (the panel sends the worker a copy). */
  spans(frame: ImageBitmap, snap: PageSnapshot, goal: string, vault: Vault): Promise<SpanStage>;
  rects(spans: { runId: string; start: number; end: number }[]): Promise<Box[][]>;
  redact(frame: ImageBitmap, dets: Detection[], tokens: TokenMap): Promise<Redacted>;
  send(req: StepRequest, signal: AbortSignal): Promise<StepResponse>;
  execute(a: ResolvedAction): Promise<ExecResult>;
  navigate(url: string): Promise<void>;
  settle(): Promise<void>;
  confirm(reason: string, a: Action): Promise<boolean>;
  askUser(message: string): Promise<string | null>;
  modelBytes: number;
};

export type AgentEvent =
  | {
      kind: 'step';
      n: number;
      preview: Blob;
      original?: Blob;
      request: StepRequest;
      metrics: StepMetrics;
      detections: DetectionSummary[];
      frame: { w: number; h: number };
      scale: number;
      requestBytes: number;
      imageBytes: number;
    }
  | { kind: 'action'; n: number; action: Action; verdict: Verdict; confidence?: number }
  | { kind: 'needs_user'; reason: string }
  | { kind: 'blocked'; reason: string; leaks?: LeakHit[] }
  | { kind: 'notice'; message: string }
  | { kind: 'error'; message: string };

export type TaskResult = { status: 'done' | 'stopped' | 'blocked' | 'failed'; summary: string; steps: number };

const MAX_REJECTIONS = 3;
const OBSERVE_TRIES = 3;
const SEND_TRIES = 3;
const MAX_REPEATS = 5;
/** Actions a planner may legitimately repeat (long pages); the step limit still bounds them. */
const REPEATABLE = new Set<Action['type']>(['scroll', 'wait']);
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** Timeouts, network failures, 429 and 5xx are worth another try; auth and validation errors are not. */
const transient = (e: unknown) => {
  const x = e as { name?: string; status?: number | null };
  return x?.name === 'ServerError' && (x.status == null || x.status === 429 || x.status >= 500);
};

class Stop extends Error {
  constructor(readonly result: Omit<TaskResult, 'steps'>) {
    super(result.summary);
  }
}

const base64Bytes = (b64: string) => Math.floor((b64.length * 3) / 4) - (b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0);
const sameState = (a: FrameState, b: FrameState) => JSON.stringify(a) === JSON.stringify(b);
const errText = (e: unknown) => (e instanceof Error ? `${e.name}: ${e.message}` : String(e));

/**
 * One task: observe → redact → leak-gate → plan (server) → policy → rehydrate → act, up to 25 steps.
 * Fails closed: any analysis error, stale frame or leak ends the task before anything is sent.
 */
export async function* runTask(goal: string, vault: Vault, deps: AgentDeps, signal: AbortSignal): AsyncGenerator<AgentEvent, TaskResult> {
  const tokens = new TokenMap(vault);
  const sessionId = crypto.randomUUID();
  const history: HistoryEntry[] = [];
  let currentGoal = goal;
  let rejections = 0;
  let lastKey = '';
  let repeats = 0;
  /** `${origin} ${key}` pairs the user allowed this task (injection defence: the page controls field types). */
  const vaultAllowed = new Set<string>();
  let step = 0;
  const checkAbort = () => {
    if (signal.aborted) throw new Stop({ status: 'stopped', summary: 'stopped by user' });
  };

  try {
    for (; step < MAX_STEPS; step++) {
      checkAbort();
      const timer = new StepTimer();

      // Observe. A frame is valid only if nothing scrolled, mutated or zoomed between snapshot and capture.
      // A page that is mid-navigation makes this throw; wait and look again before giving up.
      let snap!: PageSnapshot;
      let frame!: ImageBitmap;
      for (let tries = 1; ; tries++) {
        try {
          snap = await deps.snapshot();
          frame = await deps.capture();
          if (!sameState(await deps.frameState(), snap.state)) {
            snap = await deps.snapshot();
            frame = await deps.capture();
            if (!sameState(await deps.frameState(), snap.state)) throw new Stop({ status: 'failed', summary: 'page kept changing; nothing was sent' });
          }
          break;
        } catch (e) {
          if (e instanceof Stop || tries >= OBSERVE_TRIES) throw e;
          yield { kind: 'notice', message: `page not ready (${errText(e)}); looking again` };
          await deps.settle().catch(() => undefined);
          await sleep(400 * tries);
          checkAbort();
        }
      }
      if (snap.state.zoom[0] !== 1) throw new Stop({ status: 'failed', summary: 'page is pinch-zoomed; reset zoom and run again (nothing was sent)' });
      timer.mark('observe');

      let stage: SpanStage;
      try {
        stage = await deps.spans(frame, snap, currentGoal, vault);
      } catch (e) {
        throw new Stop({ status: 'failed', summary: `on-device analysis failed (${errText(e)}); nothing was sent` });
      }
      timer.mark('analyze');
      const runHits = stage.hits.filter((h) => h.sourceKind === 'run');
      let rects: Box[][];
      try {
        rects = await deps.rects(runHits.map((h) => ({ runId: h.sourceId, start: h.start, end: h.end })));
      } catch (e) {
        throw new Stop({ status: 'failed', summary: `page changed during analysis (${errText(e)}); nothing was sent` });
      }
      const dets = toDetections(stage, rects, snap);
      const red = await deps.redact(frame, dets, tokens);
      timer.mark('redact');

      const req = buildStepRequest({
        sessionId, goal: currentGoal, step, history, snap, stage, tokens,
        jpegB64: red.jpegB64, redactions: red.redactions,
        cssToOut: snap.dpr * cssToFrame(snap, stage.frame.w) * red.scale,
      });
      const leaks = findLeaks(JSON.stringify(req), tokens.secrets());
      if (leaks.length > 0) {
        yield { kind: 'blocked', reason: 'personal data survived redaction; request not sent', leaks };
        throw new Stop({ status: 'blocked', summary: 'blocked by leak gate; nothing was sent' });
      }
      timer.mark('gate');
      checkAbort();

      let resp: StepResponse | undefined;
      for (let tries = 1; !resp; tries++) {
        try {
          resp = await deps.send(req, signal);
        } catch (e) {
          checkAbort();
          if (!transient(e) || tries >= SEND_TRIES) throw new Stop({ status: 'failed', summary: `planner error: ${errText(e)}` });
          yield { kind: 'notice', message: `planner busy (${errText(e)}); retrying` };
          await sleep(600 * tries);
          checkAbort();
        }
      }
      timer.mark('server');
      const requestJson = JSON.stringify(req);
      const stepEvent: AgentEvent = {
        kind: 'step',
        n: step + 1,
        preview: red.preview,
        request: req,
        metrics: await timer.done(deps.modelBytes, stage.ep),
        detections: dets.map((d) => ({ type: d.type, source: d.source, box: [d.box.x, d.box.y, d.box.w, d.box.h] })),
        frame: stage.frame,
        scale: red.scale,
        requestBytes: requestJson.length,
        imageBytes: base64Bytes(red.jpegB64),
      };
      if (red.original) stepEvent.original = red.original;
      yield stepEvent;

      const action = resp.action;
      const verdict = checkAction(action, snap, step);
      const actionEvent: AgentEvent = { kind: 'action', n: step + 1, action, verdict };
      if (resp.confidence !== undefined) actionEvent.confidence = resp.confidence;
      yield actionEvent;

      if (action.type === 'done') return { status: 'done', summary: action.message ?? 'done', steps: step + 1 };
      if (action.type === 'ask_user') {
        const answer = await deps.askUser(action.message ?? 'The agent needs your input.');
        if (answer === null) throw new Stop({ status: 'stopped', summary: 'waiting for your input' });
        currentGoal = `${goal}\nUser said: ${answer}`;
        history.push({ action, result: 'user answered' });
        continue;
      }
      if (verdict.kind === 'reject') {
        history.push({ action, result: `rejected by client: ${verdict.reason}`.slice(0, 300) });
        if (++rejections >= MAX_REJECTIONS) throw new Stop({ status: 'failed', summary: 'planner kept proposing unsafe actions' });
        continue;
      }
      rejections = 0;
      const key = JSON.stringify([action.type, action.element_id, action.text, action.url, action.direction]);
      repeats = key === lastKey ? repeats + 1 : 1;
      lastKey = key;
      if (repeats >= MAX_REPEATS && !REPEATABLE.has(action.type)) throw new Stop({ status: 'failed', summary: `planner repeated the same action ${repeats} times; stopping` });
      if (verdict.kind === 'confirm' && !(await deps.confirm(verdict.reason, action))) {
        history.push({ action, result: 'declined by user' });
        continue;
      }

      const resolved: ResolvedAction = { ...action };
      if (action.type === 'type' || action.type === 'select') {
        const target = snap.elements.find((e) => e.id === action.element_id)!;
        const r = rehydrate(action.text ?? '', target, tokens);
        if (r.kind === 'needs_user') {
          yield { kind: 'needs_user', reason: r.reason };
          history.push({ action, result: `needs user: ${r.reason}`.slice(0, 300) });
          continue;
        }
        const fresh = r.vaultKeys.filter((k) => !vaultAllowed.has(`${snap.url_origin} ${k}`));
        if (fresh.length > 0) {
          const ok = await deps.confirm(`fill your saved ${fresh.join(', ')} into ${target.id} on ${snap.url_origin}`, action);
          if (!ok) {
            history.push({ action, result: 'declined by user' });
            continue;
          }
          for (const k of fresh) vaultAllowed.add(`${snap.url_origin} ${k}`);
        }
        resolved.value = r.value;
      }

      let result: ExecResult;
      if (action.type === 'navigate' && action.url) {
        await deps.navigate(action.url);
        result = { ok: true };
      } else {
        // A click that navigates tears down the content script mid-reply; that is a result, not a crash.
        result = await deps.execute(resolved).catch((e: unknown): ExecResult => ({ ok: false, error: errText(e) }));
      }
      history.push({ action, result: result.ok ? 'ok' : `error: ${result.error}`.slice(0, 300) });
      await deps.settle();
    }
    return { status: 'failed', summary: `step limit ${MAX_STEPS} reached`, steps: step };
  } catch (e) {
    if (e instanceof Stop) return { ...e.result, steps: step };
    yield { kind: 'error', message: errText(e) };
    return { status: 'failed', summary: errText(e), steps: step };
  } finally {
    tokens.clear();
  }
}
