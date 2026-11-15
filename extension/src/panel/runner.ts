import type { AgentEvent, TaskResult } from '../agent/loop';
import type { Vault } from '../redact/tokens';
import type { Action } from '../shared/step';
import type { Settings } from './store';

export type UiHooks = {
  confirm(reason: string, action: Action): Promise<boolean>;
  askUser(message: string): Promise<string | null>;
};

/** Runs one task and streams its events. The extension wires the real one; tests pass a fake. */
export type TaskRunner = (goal: string, vault: Vault, settings: Settings, ui: UiHooks, signal: AbortSignal) => AsyncGenerator<AgentEvent, TaskResult>;
