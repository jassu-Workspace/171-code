import { useState } from 'react';
import type { AgentEvent } from '../agent/loop';
import type { StepMetrics } from '../metrics/metrics';
import type { Vault } from '../redact/tokens';
import { VAULT_KEYS, type VaultKey } from '../shared/pii-types';
import type { StepRequest } from '../shared/step';
import { serverUrlError, type Settings } from './store';

export const input =
  'mt-1 block w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600';
export const primary =
  'rounded-md bg-blue-700 px-3 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600';

export type LogLine = { id: number; tone: 'info' | 'warn' | 'error' | 'ok'; text: string };

export function TaskView(props: {
  goal: string;
  setGoal: (g: string) => void;
  canRun: boolean;
  running: boolean;
  onRun: () => void;
  onStop: () => void;
  log: LogLine[];
  missingSettings: boolean;
}) {
  const tone = { info: 'text-slate-700', ok: 'text-green-800', warn: 'text-amber-800', error: 'text-red-800' } as const;
  return (
    <section className="space-y-3">
      <label className="block text-sm font-medium" htmlFor="goal">
        What should the agent do?
      </label>
      <textarea id="goal" rows={3} className={input} value={props.goal} onChange={(e) => props.setGoal(e.target.value)} placeholder="e.g. Fill this form with my details" />
      {props.missingSettings && <p className="text-sm text-amber-800">Set the planner URL and API key in Settings first.</p>}
      <div className="flex gap-2">
        <button type="button" className={primary} disabled={!props.canRun} onClick={props.onRun}>
          Run
        </button>
        <button type="button" className="rounded-md border border-slate-300 px-3 py-2 text-sm disabled:opacity-50" disabled={!props.running} onClick={props.onStop}>
          Stop
        </button>
      </div>
      <ol aria-live="polite" className="space-y-1 text-sm">
        {props.log.map((l) => (
          <li key={l.id} className={tone[l.tone]}>
            {l.text}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function PreviewView(props: { original: string | null; redacted: string | null; request: StepRequest | null }) {
  const shown = props.request ? { ...props.request, screenshot_jpeg_b64: `<${props.request.screenshot_jpeg_b64.length} base64 chars>` } : null;
  return (
    <section className="space-y-3">
      {!props.redacted && <p className="text-sm text-slate-600">Run a task to see exactly what leaves this device.</p>}
      <div className="grid gap-2">
        {props.original && (
          <figure>
            <figcaption className="text-xs font-medium text-slate-600">On your screen (stays on device)</figcaption>
            <img src={props.original} alt="Current page as captured locally" className="w-full rounded border border-slate-200" />
          </figure>
        )}
        {props.redacted && (
          <figure>
            <figcaption className="text-xs font-medium text-slate-600">Sent to the planner</figcaption>
            <img src={props.redacted} alt="Redacted screenshot that was sent" className="w-full rounded border border-slate-200" />
          </figure>
        )}
      </div>
      {shown && (
        <details>
          <summary className="cursor-pointer text-sm font-medium">Exact request body</summary>
          <pre className="mt-1 max-h-80 overflow-auto rounded bg-slate-900 p-2 text-xs text-slate-100">{JSON.stringify(shown, null, 2)}</pre>
        </details>
      )}
    </section>
  );
}

const VAULT_LABELS: Record<VaultKey, string> = {
  NAME: 'Full name', EMAIL: 'Email', PHONE: 'Phone', DOB: 'Date of birth', ADDRESS: 'Address', PINCODE: 'Pincode', PAN: 'PAN', AADHAAR: 'Aadhaar',
};

function SecretField(props: { label: string; value: string; onChange(v: string): void }) {
  const [focused, setFocused] = useState(false);
  return (
    <label className="block text-sm">
      {props.label}
      <input
        className={input}
        type={focused ? 'text' : 'password'}
        autoComplete="off"
        value={props.value}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(e) => props.onChange(e.target.value)}
      />
    </label>
  );
}

export function VaultView(props: { vault: Vault; remember: boolean; onSave(v: Vault, remember: boolean): void }) {
  const [draft, setDraft] = useState<Vault>(props.vault);
  const [remember, setRemember] = useState(props.remember);
  const [saved, setSaved] = useState(false);
  return (
    <form
      className="space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        props.onSave(draft, remember);
        setSaved(true);
      }}
    >
      <p className="text-sm text-slate-600">
        Your details stay on this device. The planner only ever sees placeholders like ⟦VAULT.EMAIL⟧.
      </p>
      {VAULT_KEYS.map((k) => (
        <SecretField key={k} label={VAULT_LABELS[k]} value={draft[k] ?? ''} onChange={(v) => (setSaved(false), setDraft({ ...draft, [k]: v }))} />
      ))}
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
        Remember on this device (otherwise cleared when the browser closes)
      </label>
      <button type="submit" className={primary}>
        Save vault
      </button>
      {saved && <p className="text-sm text-green-800">Saved.</p>}
    </form>
  );
}

export function MetricsView(props: { rows: { n: number; m: StepMetrics }[] }) {
  const last = props.rows.at(-1)?.m;
  const exportJson = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(props.rows, null, 2)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `veilsight-metrics-${Date.now()}.json` });
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <section className="space-y-3 text-sm">
      {!last && <p className="text-slate-600">No steps yet.</p>}
      {last && (
        <dl className="grid grid-cols-2 gap-x-3 gap-y-1">
          <dt className="text-slate-600">Model bytes</dt>
          <dd>{(last.modelBytes / 1e6).toFixed(1)} MB</dd>
          <dt className="text-slate-600">Heap</dt>
          <dd>{last.heapBytes ? `${(last.heapBytes / 1e6).toFixed(0)} MB` : 'n/a'}</dd>
          <dt className="text-slate-600">Backends</dt>
          <dd className="font-mono text-xs">{Object.entries(last.ep).map(([k, v]) => `${k}:${v}`).join(' ')}</dd>
        </dl>
      )}
      {props.rows.length > 0 && (
        <table className="w-full text-left text-xs">
          <caption className="sr-only">Per-step timings in milliseconds</caption>
          <thead>
            <tr>
              {['#', 'observe', 'analyze', 'redact', 'gate', 'server', 'total'].map((h) => (
                <th key={h} scope="col" className="pr-2 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {props.rows.map(({ n, m }) => (
              <tr key={n}>
                <td>{n}</td>
                {['observe', 'analyze', 'redact', 'gate', 'server'].map((k) => (
                  <td key={k}>{Math.round(m.marks[k] ?? 0)}</td>
                ))}
                <td>{Math.round(m.totalMs)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <button type="button" className="rounded-md border border-slate-300 px-3 py-1.5 disabled:opacity-50" disabled={props.rows.length === 0} onClick={exportJson}>
        Export JSON
      </button>
    </section>
  );
}

export function SettingsView(props: { settings: Settings; onSave(s: Settings): void; modelStatus: string }) {
  const [url, setUrl] = useState(props.settings.serverUrl);
  const [key, setKey] = useState(props.settings.apiKey);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  return (
    <form
      className="space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        const err = serverUrlError(url.trim()) ?? (key.trim() ? null : 'Enter the API key.');
        setError(err);
        setSaved(!err);
        if (!err) props.onSave({ serverUrl: url.trim().replace(/\/+$/, ''), apiKey: key.trim() });
      }}
    >
      <label className="block text-sm">
        Server URL
        <input className={input} type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://planner.example.com" />
      </label>
      <label className="block text-sm">
        API key
        <input className={input} type="password" autoComplete="off" value={key} onChange={(e) => setKey(e.target.value)} />
      </label>
      {error && (
        <p role="alert" className="text-sm text-red-800">
          {error}
        </p>
      )}
      <button type="submit" className={primary}>
        Save settings
      </button>
      {saved && <p className="text-sm text-green-800">Saved.</p>}
      <p className="text-xs text-slate-600">On-device models: {props.modelStatus}</p>
    </form>
  );
}

export function describeEvent(e: AgentEvent): Omit<LogLine, 'id'> | null {
  switch (e.kind) {
    case 'step':
      return { tone: 'info', text: `Step ${e.n}: sent ${e.request.redactions.length} redactions, ${e.request.elements.length} elements (${Math.round(e.metrics.totalMs)} ms)` };
    case 'action': {
      const a = e.action;
      const what = `${a.type}${a.element_id ? ` ${a.element_id}` : ''}${a.text ? ` "${a.text}"` : ''}${a.url ? ` ${a.url}` : ''}`;
      const tone = e.verdict.kind === 'allow' ? 'info' : e.verdict.kind === 'confirm' ? 'warn' : 'error';
      return { tone, text: `→ ${what}${e.verdict.kind === 'allow' ? '' : ` (${e.verdict.kind}: ${e.verdict.reason})`}` };
    }
    case 'needs_user':
      return { tone: 'warn', text: `Needs you: ${e.reason}` };
    case 'blocked':
      return { tone: 'error', text: `Blocked: ${e.reason}${e.leaks ? ` (${e.leaks.map((l) => `${l.type} at ${l.path}`).join(', ')})` : ''}` };
    case 'error':
      return { tone: 'error', text: e.message };
  }
}
