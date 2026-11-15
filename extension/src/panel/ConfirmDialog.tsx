import { useEffect, useRef, useState } from 'react';

function useModal(open: boolean) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return ref;
}

const btn = 'rounded-md px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600';

/** Asks before a risky action. Decline is focused and is what Esc does. */
export function ConfirmDialog(props: { open: boolean; reason: string; actionText: string; origin: string; onAnswer(ok: boolean): void }) {
  const ref = useModal(props.open);
  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-title"
      className="m-auto w-[min(92vw,420px)] rounded-lg bg-white p-4 text-slate-900 shadow-xl backdrop:bg-black/40"
      onCancel={(e) => {
        e.preventDefault();
        props.onAnswer(false);
      }}
    >
      <h2 id="confirm-title" className="text-base font-semibold">
        Allow this action?
      </h2>
      <p className="mt-2 text-sm">
        The agent wants to <strong>{props.actionText}</strong> on <span className="font-mono">{props.origin}</span>.
      </p>
      <p className="mt-1 text-sm text-amber-800">{props.reason}</p>
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" autoFocus className={`${btn} bg-slate-200 text-slate-900 hover:bg-slate-300`} onClick={() => props.onAnswer(false)}>
          Decline
        </button>
        <button type="button" className={`${btn} bg-amber-600 text-white hover:bg-amber-700`} onClick={() => props.onAnswer(true)}>
          Allow once
        </button>
      </div>
    </dialog>
  );
}

/** The planner asked a question. Answers are tokenized like any page text before they are sent. */
export function AskDialog(props: { open: boolean; question: string; onAnswer(answer: string | null): void }) {
  const ref = useModal(props.open);
  const [text, setText] = useState('');
  return (
    <dialog
      ref={ref}
      aria-labelledby="ask-title"
      className="m-auto w-[min(92vw,420px)] rounded-lg bg-white p-4 text-slate-900 shadow-xl backdrop:bg-black/40"
      onCancel={(e) => {
        e.preventDefault();
        props.onAnswer(null);
      }}
    >
      <form
        method="dialog"
        onSubmit={(e) => {
          e.preventDefault();
          props.onAnswer(text.trim() || null);
          setText('');
        }}
      >
        <h2 id="ask-title" className="text-base font-semibold">
          The agent needs your input
        </h2>
        <label className="mt-2 block text-sm">
          {props.question}
          <textarea autoFocus value={text} onChange={(e) => setText(e.target.value)} className="mt-1 block w-full rounded-md border border-slate-300 p-2" rows={3} />
        </label>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" className={`${btn} bg-slate-200 hover:bg-slate-300`} onClick={() => props.onAnswer(null)}>
            Stop task
          </button>
          <button type="submit" className={`${btn} bg-blue-700 text-white hover:bg-blue-800`}>
            Send answer
          </button>
        </div>
      </form>
    </dialog>
  );
}
