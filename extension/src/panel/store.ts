import { api } from '../platform/browser';
import type { Vault } from '../redact/tokens';

export type Settings = { serverUrl: string; apiKey: string };
export type StoredState = { settings: Settings; vault: Vault; rememberVault: boolean };

export interface PanelStore {
  load(): Promise<StoredState>;
  saveSettings(s: Settings): Promise<void>;
  saveVault(v: Vault, remember: boolean): Promise<void>;
}

const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])$/;

/** null if usable; else a message. TLS is required except for a planner on this machine. */
export function serverUrlError(raw: string): string | null {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return 'Enter a full URL, e.g. https://planner.example.com';
  }
  if (u.protocol === 'https:') return null;
  if (u.protocol === 'http:' && LOCAL_HOST.test(u.hostname)) return null;
  return 'The planner must use https:// (plain http is allowed only for localhost).';
}

type Saved = { settings?: Settings; vault?: Vault; rememberVault?: boolean };

/**
 * Settings live in storage.local. The vault lives in storage.session (memory only, cleared when the
 * browser closes) unless the user opts in to "remember on this device".
 */
export const extensionStore: PanelStore = {
  async load() {
    const local = await api.storage.local.get<Saved>(['settings', 'vault', 'rememberVault']);
    const session = await api.storage.session.get<Saved>(['vault']);
    return {
      settings: local.settings ?? { serverUrl: '', apiKey: '' },
      vault: local.rememberVault ? (local.vault ?? {}) : (session.vault ?? {}),
      rememberVault: local.rememberVault ?? false,
    };
  },
  async saveSettings(settings) {
    await api.storage.local.set({ settings });
  },
  async saveVault(vault, remember) {
    await api.storage.session.set({ vault });
    if (remember) await api.storage.local.set({ vault, rememberVault: true });
    else {
      await api.storage.local.remove('vault');
      await api.storage.local.set({ rememberVault: false });
    }
  },
};
