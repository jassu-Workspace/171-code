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

/** Browsers block extensions from reading their own pages (New Tab, settings, Web Store). null if readable or unknown. */
export function unreadablePage(url: string | undefined): string | null {
  if (url === undefined) return null;
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const web = u.protocol === 'https:' || u.protocol === 'http:' || u.protocol === 'file:';
  const store = u.hostname === 'chromewebstore.google.com' || (u.hostname === 'chrome.google.com' && u.pathname.startsWith('/webstore'));
  if (web && !store) return null;
  return 'Open a website in this tab first (for example amazon.in). The browser does not let extensions read its own pages, such as the New Tab page or settings.';
}
