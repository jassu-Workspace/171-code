import type { PageSnapshot } from '../content/snapshot';
import type { Box } from '../shared/geometry';
import type { BBox, ElementOut, HistoryEntry, Redaction, StepRequest } from '../shared/step';
import { validateStepRequest } from '../shared/validate';
import type { SpanHit, SpanStage } from '../worker/analyze';
import type { TokenMap } from './tokens';

export class PayloadError extends Error {
  override name = 'PayloadError';
}

const LIMITS = { goal: 2000, title: 300, label: 200, text: 500, elements: 400, history: 25 } as const;
const ORIGIN = /^https?:\/\/[^/?#\s]+$/;

/** Replace each span with its token. Spans index into `text`. */
function tokenize(text: string, spans: readonly SpanHit[], tokens: TokenMap): string {
  let out = text;
  for (const s of [...spans].sort((a, b) => b.start - a.start)) {
    out = out.slice(0, s.start) + tokens.tokenFor(s.value, s.type, s.sourceId, s.source) + out.slice(s.end);
  }
  return out;
}

/** Truncate without leaving half a ⟦token⟧. */
function cut(s: string, max: number): string {
  if (s.length <= max) return s;
  const t = s.slice(0, max);
  const open = t.lastIndexOf('⟦');
  return open > t.lastIndexOf('⟧') ? t.slice(0, open) : t;
}

const toBBox = (b: Box, k: number): BBox => [
  Math.max(0, Math.round(b.x * k)), Math.max(0, Math.round(b.y * k)), Math.max(0, Math.round(b.w * k)), Math.max(0, Math.round(b.h * k)),
];

export type BuildArgs = {
  sessionId: string;
  goal: string;
  step: number;
  history: readonly HistoryEntry[];
  snap: PageSnapshot;
  stage: SpanStage;
  tokens: TokenMap;
  jpegB64: string;
  redactions: readonly Redaction[];
  /** CSS px → output screenshot px. */
  cssToOut: number;
};

/** The only object that leaves the device. Every text field is tokenized; result is schema-validated. */
export function buildStepRequest(a: BuildArgs): StepRequest {
  if (!ORIGIN.test(a.snap.url_origin)) throw new PayloadError(`unsupported page origin: ${a.snap.url_origin}`);
  const hitsFor = (kind: SpanHit['sourceKind'], id: string, field: SpanHit['field']) =>
    a.stage.hits.filter((h) => h.sourceKind === kind && h.sourceId === id && h.field === field);

  const elements: ElementOut[] = [...a.snap.elements]
    .sort((x, y) => x.bbox.y - y.bbox.y || x.bbox.x - y.bbox.x)
    .slice(0, LIMITS.elements)
    .map((e) => {
      const labelHits = hitsFor('element', e.id, 'label');
      const textHits = hitsFor('element', e.id, 'text');
      let text: string;
      if (e.domType && e.text && textHits.length === 0) {
        // Field type says PII even though no detector fired on its value: tokenize the whole value.
        text = a.tokens.tokenFor(e.text, e.domType, e.id, 'dom');
      } else {
        text = tokenize(e.text, textHits, a.tokens);
      }
      return {
        id: e.id,
        role: e.role.slice(0, 40),
        label: cut(tokenize(e.label, labelHits, a.tokens), LIMITS.label),
        text: cut(text, LIMITS.text),
        bbox: toBBox(e.bbox, a.cssToOut),
        sensitive: e.domType !== null || labelHits.length > 0 || textHits.length > 0,
        editable: e.editable,
      };
    });

  const req: StepRequest = {
    session_id: a.sessionId,
    goal: cut(tokenize(a.goal, hitsFor('goal', 'goal', 'text'), a.tokens), LIMITS.goal),
    step: a.step,
    history: a.history.slice(-LIMITS.history),
    page: {
      url_origin: a.snap.url_origin,
      title: cut(tokenize(a.snap.title, hitsFor('title', 'title', 'text'), a.tokens), LIMITS.title),
      viewport: [Math.max(1, Math.round(a.snap.viewport[0])), Math.max(1, Math.round(a.snap.viewport[1]))],
    },
    elements,
    redactions: a.redactions.slice(0, 500),
    // json2ts renders maxItems as a tuple union; the schema check below enforces the bound.
    vault_keys: a.tokens.vaultKeys().map((k) => `VAULT.${k}` as const) as StepRequest['vault_keys'],
    screenshot_jpeg_b64: a.jpegB64,
  };
  return validateStepRequest(req);
}
