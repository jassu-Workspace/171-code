import { api } from '../platform/browser';
import { CONTENT_CHANNEL, type ContentResponse, type Envelope } from '../shared/messages';
import { executeAction } from './execute';
import { cleanupSnapshot, frameState, rectsForRange, snapshotPage } from './snapshot';

const SETTLE_MS = 300;

type ShadowApis = { dom?: { openOrClosedShadowRoot?(el: Element): ShadowRoot | null } };
/** Closed shadow roots: chrome.dom on Chrome, element.openOrClosedShadowRoot on Firefox. */
const shadowRootOf = (el: Element): ShadowRoot | null => {
  const ff = (el as Element & { openOrClosedShadowRoot?: () => ShadowRoot | null }).openOrClosedShadowRoot;
  if (typeof ff === 'function') return ff.call(el);
  // chrome.dom accepts only HTMLElement; SVG and MathML elements make it throw.
  if (!(el instanceof HTMLElement)) return el.shadowRoot;
  return (globalThis.chrome as unknown as ShadowApis | undefined)?.dom?.openOrClosedShadowRoot?.(el) ?? el.shadowRoot;
};
const SETTLE_TIMEOUT_MS = 8000;

async function settle(): Promise<void> {
  const deadline = Date.now() + SETTLE_TIMEOUT_MS;
  while (document.readyState !== 'complete' && Date.now() < deadline) await new Promise((r) => setTimeout(r, 100));
  await new Promise((r) => setTimeout(r, SETTLE_MS));
}

async function handle(env: Envelope): Promise<ContentResponse> {
  const req = env.req;
  switch (req.kind) {
    case 'snapshot':
      return { kind: 'snapshot', snap: snapshotPage(document, window, { shadowRootOf }) };
    case 'state':
      return { kind: 'state', state: frameState(window) };
    case 'getRects':
      return { kind: 'rects', rects: req.spans.map((s) => rectsForRange(s.runId, s.start, s.end)) };
    case 'execute':
      return { kind: 'executed', result: await executeAction(req.action, document, window) };
    case 'settle':
      await settle();
      return { kind: 'ok' };
    case 'cleanup':
      cleanupSnapshot(document);
      return { kind: 'ok' };
  }
}

// Injected on demand by the panel; guard against double injection into the same document.
const flag = '__veilsightContent';
const g = globalThis as Record<string, unknown>;
if (!g[flag]) {
  g[flag] = true;
  api.runtime.onMessage.addListener((msg: unknown, sender, sendResponse) => {
    const env = msg as Partial<Envelope> | null;
    if (sender.id !== api.runtime.id || env?.channel !== CONTENT_CHANNEL || !env.req) return false;
    handle(env as Envelope).then(sendResponse, (e: unknown) =>
      sendResponse({ kind: 'error', message: e instanceof Error ? e.message : String(e) } satisfies ContentResponse),
    );
    return true;
  });
}
