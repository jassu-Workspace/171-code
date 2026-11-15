import type { PageSnapshot } from '../content/snapshot';
import type { Vault } from '../redact/tokens';
import type { Ep } from '../vision/runtime';
import type { SpanStage } from './analyze';

export type WorkerRequest =
  | { kind: 'init'; ortBase: string; modelBase: string; wasmOnly?: boolean }
  | { kind: 'spans'; frame: ImageBitmap; snap: PageSnapshot; goal: string; vault: Vault };

export type WorkerReply =
  | { kind: 'ready'; ep: Record<string, Ep>; modelBytes: number }
  | { kind: 'spans'; stage: SpanStage }
  | { kind: 'error'; message: string };
