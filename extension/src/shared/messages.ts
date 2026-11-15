import type { ExecResult, ResolvedAction } from '../content/execute';
import type { FrameState, PageSnapshot } from '../content/snapshot';
import type { Box } from './geometry';

/** Panel → content script. */
export type ContentRequest =
  | { kind: 'snapshot' }
  | { kind: 'state' }
  | { kind: 'getRects'; spans: { runId: string; start: number; end: number }[] }
  | { kind: 'execute'; action: ResolvedAction }
  | { kind: 'settle' }
  | { kind: 'cleanup' };

export type ContentResponse =
  | { kind: 'snapshot'; snap: PageSnapshot }
  | { kind: 'state'; state: FrameState }
  | { kind: 'rects'; rects: Box[][] }
  | { kind: 'executed'; result: ExecResult }
  | { kind: 'ok' }
  | { kind: 'error'; message: string };

export const CONTENT_CHANNEL = 'veilsight/content';
export type Envelope = { channel: typeof CONTENT_CHANNEL; req: ContentRequest };
