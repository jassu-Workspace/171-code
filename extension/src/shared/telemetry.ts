import type { PiiType } from './pii-types';
import type { Action, Redaction } from './step';

/**
 * Live run data from the side panel to the monitoring dashboard. Both are pages of this extension, so a
 * BroadcastChannel keeps everything on the device. The panel owns the state; dashboards ask with `hello`
 * and then receive a full snapshot after every change.
 */
export const CHANNEL = 'veilsight-telemetry';
export const MAX_STEPS = 50;
/** Screenshots are large: keep them only for the most recent steps. */
export const MAX_IMAGE_STEPS = 5;
const MAX_LOG = 200;

export type DetectionSummary = { type: PiiType; source: 'dom' | 'rule' | 'ner' | 'ocr' | 'face'; box: [number, number, number, number] };

export type StepRecord = {
  n: number;
  at: number;
  origin: string;
  title: string;
  timings: Record<string, number>;
  totalMs: number;
  heapBytes?: number;
  modelBytes: number;
  ep: Record<string, string>;
  /** Screenshot size in device pixels; `detections` boxes are in these pixels. */
  frame: { w: number; h: number };
  /** Sent-image px per frame px. */
  scale: number;
  detections: DetectionSummary[];
  redactions: Redaction[];
  elements: number;
  requestBytes: number;
  imageBytes: number;
  /** The request body that was sent, without the image. */
  request: Record<string, unknown>;
  /** Exactly what the planner received. */
  sent?: Blob;
  /** The local, unredacted capture (never leaves the device). */
  original?: Blob;
  action?: Action;
  verdict?: string;
  confidence?: number;
};

export type RunState = 'idle' | 'running' | 'done' | 'stopped' | 'blocked' | 'failed';
export type RunStatus = { state: RunState; goal?: string; summary?: string; startedAt?: number; endedAt?: number; steps: number };
export type LogEntry = { at: number; tone: 'info' | 'ok' | 'warn' | 'error'; text: string };
export type EngineInfo = { ep: Record<string, string>; modelBytes: number };
export type Snapshot = { status: RunStatus; steps: StepRecord[]; log: LogEntry[]; engine?: EngineInfo };

type Message = { kind: 'hello' } | { kind: 'snapshot'; snap: Snapshot };

export class TelemetryHub {
  private readonly channel: BroadcastChannel;
  private status: RunStatus = { state: 'idle', steps: 0 };
  private steps: StepRecord[] = [];
  private entries: LogEntry[] = [];
  private engine: EngineInfo | undefined;

  constructor(name = CHANNEL) {
    this.channel = new BroadcastChannel(name);
    this.channel.onmessage = (e: MessageEvent<Message>) => {
      if (e.data?.kind === 'hello') this.publish();
    };
  }

  snapshot(): Snapshot {
    const snap: Snapshot = { status: { ...this.status }, steps: [...this.steps], log: [...this.entries] };
    if (this.engine) snap.engine = this.engine;
    return snap;
  }

  startRun(goal: string): void {
    this.status = { state: 'running', goal, startedAt: Date.now(), steps: 0 };
    this.steps = [];
    this.entries = [];
    this.publish();
  }

  setEngine(info: EngineInfo): void {
    this.engine = info;
    this.publish();
  }

  recordStep(rec: StepRecord): void {
    this.steps.push(rec);
    if (this.steps.length > MAX_STEPS) this.steps.splice(0, this.steps.length - MAX_STEPS);
    // Drop images from older steps to bound memory.
    const keepFrom = this.steps.length - MAX_IMAGE_STEPS;
    this.steps.forEach((s, i) => {
      if (i < keepFrom && (s.sent || s.original)) {
        const copy = { ...s };
        delete copy.sent;
        delete copy.original;
        this.steps[i] = copy;
      }
    });
    this.status = { ...this.status, steps: rec.n };
    this.publish();
  }

  recordAction(n: number, action: Action, verdict: string, confidence?: number): void {
    const i = this.steps.findIndex((s) => s.n === n);
    if (i < 0) return;
    const s: StepRecord = { ...this.steps[i]!, action, verdict };
    if (confidence !== undefined) s.confidence = confidence;
    this.steps[i] = s;
    this.publish();
  }

  log(entry: Omit<LogEntry, 'at'>): void {
    this.entries.push({ ...entry, at: Date.now() });
    if (this.entries.length > MAX_LOG) this.entries.splice(0, this.entries.length - MAX_LOG);
    this.publish();
  }

  endRun(result: { status: Exclude<RunState, 'idle' | 'running'>; summary: string; steps: number }): void {
    this.status = { ...this.status, state: result.status, summary: result.summary, steps: result.steps, endedAt: Date.now() };
    this.publish();
  }

  close(): void {
    this.channel.close();
  }

  private publish(): void {
    this.channel.postMessage({ kind: 'snapshot', snap: this.snapshot() } satisfies Message);
  }
}

/** Dashboard side: receive snapshots (the current one immediately, if a panel is open). Returns unsubscribe. */
export function subscribe(onSnapshot: (s: Snapshot) => void, name = CHANNEL): () => void {
  const channel = new BroadcastChannel(name);
  channel.onmessage = (e: MessageEvent<Message>) => {
    if (e.data?.kind === 'snapshot') onSnapshot(e.data.snap);
  };
  channel.postMessage({ kind: 'hello' } satisfies Message);
  return () => channel.close();
}
