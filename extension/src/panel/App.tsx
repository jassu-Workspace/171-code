import { useCallback, useEffect, useRef, useState } from 'react';
import type { StepMetrics } from '../metrics/metrics';
import type { Vault } from '../redact/tokens';
import type { Action, StepRequest } from '../shared/step';
import { AskDialog, ConfirmDialog } from './ConfirmDialog';
import type { TaskRunner } from './runner';
import type { PanelStore, Settings, StoredState } from './store';
import { MetricsView, PreviewView, SettingsView, TaskView, VaultView, describeEvent, type LogLine } from './views';

const TABS = ['Task', 'Preview', 'Vault', 'Metrics', 'Settings'] as const;
type Tab = (typeof TABS)[number];

type Pending<T> = { resolve(v: T): void } | null;

export function App(props: { store: PanelStore; runner: TaskRunner; modelStatus?: string }) {
  const [state, setState] = useState<StoredState | null>(null);
  const [tab, setTab] = useState<Tab>('Task');
  const [goal, setGoal] = useState('');
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState<LogLine[]>([]);
  const [preview, setPreview] = useState<{ redacted: string | null; request: StepRequest | null }>({ redacted: null, request: null });
  const [metrics, setMetrics] = useState<{ n: number; m: StepMetrics }[]>([]);
  const [confirm, setConfirm] = useState<{ reason: string; action: Action; origin: string } | null>(null);
  const [ask, setAsk] = useState<string | null>(null);
  const confirmRef = useRef<Pending<boolean>>(null);
  const askRef = useRef<Pending<string | null>>(null);
  const abortRef = useRef<AbortController | null>(null);
  const nextId = useRef(0);

  useEffect(() => {
    void props.store.load().then(setState);
  }, [props.store]);

  const push = useCallback((l: Omit<LogLine, 'id'>) => setLog((xs) => [...xs, { ...l, id: nextId.current++ }]), []);

  const settings: Settings = state?.settings ?? { serverUrl: '', apiKey: '' };
  const configured = Boolean(settings.serverUrl && settings.apiKey);
  const canRun = configured && goal.trim().length > 0 && !running && state !== null;

  const run = async () => {
    if (!state) return;
    const ac = new AbortController();
    abortRef.current = ac;
    setRunning(true);
    setLog([]);
    setMetrics([]);
    let origin = '';
    const ui = {
      confirm: (reason: string, action: Action) =>
        new Promise<boolean>((resolve) => {
          confirmRef.current = { resolve };
          setConfirm({ reason, action, origin });
        }),
      askUser: (q: string) =>
        new Promise<string | null>((resolve) => {
          askRef.current = { resolve };
          setAsk(q);
        }),
    };
    try {
      const gen = props.runner(goal.trim(), state.vault, settings, ui, ac.signal);
      for (;;) {
        const r = await gen.next();
        if (r.done) {
          const tone = r.value.status === 'done' ? 'ok' : r.value.status === 'stopped' ? 'warn' : 'error';
          push({ tone, text: `${r.value.status.toUpperCase()} after ${r.value.steps} step(s): ${r.value.summary}` });
          break;
        }
        const e = r.value;
        if (e.kind === 'step') {
          origin = e.request.page.url_origin;
          const url = URL.createObjectURL(e.preview);
          setPreview((p) => {
            if (p.redacted) URL.revokeObjectURL(p.redacted);
            return { redacted: url, request: e.request };
          });
          setMetrics((m) => [...m, { n: e.n, m: e.metrics }]);
        }
        const line = describeEvent(e);
        if (line) push(line);
      }
    } catch (e) {
      push({ tone: 'error', text: e instanceof Error ? e.message : String(e) });
    } finally {
      setRunning(false);
      abortRef.current = null;
    }
  };

  const answerConfirm = (ok: boolean) => {
    confirmRef.current?.resolve(ok);
    confirmRef.current = null;
    setConfirm(null);
  };
  const answerAsk = (a: string | null) => {
    askRef.current?.resolve(a);
    askRef.current = null;
    setAsk(null);
  };

  const saveSettings = (s: Settings) => {
    void props.store.saveSettings(s);
    setState((st) => (st ? { ...st, settings: s } : st));
  };
  const saveVault = (v: Vault, remember: boolean) => {
    void props.store.saveVault(v, remember);
    setState((st) => (st ? { ...st, vault: v, rememberVault: remember } : st));
  };

  const actionText = (a: Action) => `${a.type}${a.element_id ? ` ${a.element_id}` : ''}${a.url ? ` → ${a.url}` : ''}`;

  return (
    <main className="mx-auto max-w-xl p-3 text-slate-900">
      <header className="mb-3 flex items-baseline justify-between">
        <h1 className="text-lg font-semibold">VeilSight</h1>
        <span className="text-xs text-slate-600">PII never leaves this device</span>
      </header>
      <div role="tablist" aria-label="Sections" className="mb-3 flex gap-1 border-b border-slate-200">
        {TABS.map((t) => (
          <button
            key={t}
            role="tab"
            id={`tab-${t}`}
            aria-selected={tab === t}
            aria-controls={`panel-${t}`}
            className={`-mb-px border-b-2 px-2 py-1.5 text-sm ${tab === t ? 'border-blue-700 font-medium text-blue-800' : 'border-transparent text-slate-700 hover:text-slate-900'}`}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === 'Task' && (
          <TaskView
            goal={goal}
            setGoal={setGoal}
            canRun={canRun}
            running={running}
            onRun={() => void run()}
            onStop={() => abortRef.current?.abort()}
            log={log}
            missingSettings={state !== null && !configured}
          />
        )}
        {tab === 'Preview' && <PreviewView original={null} redacted={preview.redacted} request={preview.request} />}
        {tab === 'Vault' && state && <VaultView vault={state.vault} remember={state.rememberVault} onSave={saveVault} />}
        {tab === 'Metrics' && <MetricsView rows={metrics} />}
        {tab === 'Settings' && state && <SettingsView settings={state.settings} onSave={saveSettings} modelStatus={props.modelStatus ?? 'loaded on first run'} />}
      </div>
      <ConfirmDialog open={confirm !== null} reason={confirm?.reason ?? ''} actionText={confirm ? actionText(confirm.action) : ''} origin={confirm?.origin ?? ''} onAnswer={answerConfirm} />
      <AskDialog open={ask !== null} question={ask ?? ''} onAnswer={answerAsk} />
    </main>
  );
}
