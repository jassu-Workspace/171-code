import type { PageSnapshot } from '../content/snapshot';
import { mergeSpans } from '../pii/merge';
import type { NerModel } from '../pii/ner';
import { findPatternPii, type PiiSpan } from '../pii/patterns';
import { findVaultSpans } from '../pii/vault';
import type { Vault } from '../redact/tokens';
import { cssToImage, pad, type Box } from '../shared/geometry';
import type { PiiType } from '../shared/pii-types';
import type { FaceDetector } from '../vision/faces';
import { nms, type ScoredBox } from '../vision/nms';
import type { Ocr, OcrLine } from '../vision/ocr';
import type { Ep } from '../vision/runtime';

export type Models = { faces: FaceDetector; ocr: Ocr; ner: NerModel };

export type SpanHit = PiiSpan & {
  sourceKind: 'run' | 'element' | 'ocr' | 'goal' | 'title';
  /** run id, element id, OCR line index, or 'goal'/'title'. */
  sourceId: string;
  field: 'text' | 'label';
  value: string;
};

export type SpanStage = {
  hits: SpanHit[];
  faces: ScoredBox[];
  ocr: OcrLine[];
  /** Opaque regions OCR did not read: boxed whole. */
  unread: Box[];
  frame: { w: number; h: number };
  timings: Record<'faces' | 'ocr' | 'ner' | 'rules', number>;
  ep: Record<string, Ep>;
};

export type Detection = {
  type: PiiType;
  /** Screenshot (frame) pixels. */
  box: Box;
  source: 'dom' | 'rule' | 'ner' | 'ocr' | 'face';
  score: number;
  sourceId?: string;
  value?: string;
};

type Segment = { kind: SpanHit['sourceKind']; id: string; field: SpanHit['field']; text: string; offset: number; ner: boolean };

/** Text runs that are UI chrome: NER over-tags these short strings, so only rules + vault apply. */
const NO_NER_BLOCKS: ReadonlySet<string> = new Set(['label', 'button', 'legend', 'th', 'option', 'summary', 'select']);

const SEP = '\n\n';

/** `scale` argument of cssToImage for this snapshot/frame pair (frame px per device px). */
export const cssToFrame = (snap: PageSnapshot, frameW: number): number => frameW / (snap.viewport[0] * snap.dpr);

function segmentsOf(snap: PageSnapshot, ocr: OcrLine[], goal: string): Segment[] {
  const segs: Omit<Segment, 'offset'>[] = [
    { kind: 'goal', id: 'goal', field: 'text', text: goal, ner: true },
    { kind: 'title', id: 'title', field: 'text', text: snap.title, ner: true },
  ];
  for (const r of snap.runs) segs.push({ kind: 'run', id: r.id, field: 'text', text: r.text, ner: !NO_NER_BLOCKS.has(r.blockTag) });
  for (const e of snap.elements) {
    // UI labels ("PAN", "Address") are not PII and NER over-tags such short strings; rules + vault still apply.
    segs.push({ kind: 'element', id: e.id, field: 'label', text: e.label, ner: false });
    segs.push({ kind: 'element', id: e.id, field: 'text', text: e.text, ner: true });
  }
  ocr.forEach((l, i) => {
    if (!l.lowConfidence) segs.push({ kind: 'ocr', id: String(i), field: 'text', text: l.text, ner: true });
  });
  let offset = 0;
  return segs
    .filter((s) => s.text.trim())
    .map((s) => {
      const seg = { ...s, offset };
      offset += s.text.length + SEP.length;
      return seg;
    });
}

/**
 * Worker phase: faces ∥ OCR on opaque regions, then rules + NER over every text the request could carry.
 * NER runs once over all segments joined (one chunked pass instead of one model call per string).
 */
const FACE_REGION_KINDS: ReadonlySet<string> = new Set(['img', 'video', 'canvas']);
const MAX_FACE_REGIONS = 4;
const MIN_FACE_REGION_PX = 48;

/** Whole frame, plus the largest image regions at native resolution (small faces vanish when the frame is downscaled). */
async function detectFaces(frame: ImageBitmap, snap: PageSnapshot, k: number, models: Models): Promise<ScoredBox[]> {
  const regions = snap.opaque
    .filter((o) => FACE_REGION_KINDS.has(o.kind))
    .map((o) => cssToImage(o.bbox, snap.dpr, k))
    .filter((b) => b.w >= MIN_FACE_REGION_PX && b.h >= MIN_FACE_REGION_PX)
    .sort((a, b) => b.w * b.h - a.w * a.h)
    .slice(0, MAX_FACE_REGIONS);
  const all = [await models.faces.detect(frame)];
  for (const r of regions) all.push(await models.faces.detect(frame, r));
  return nms(all.flat(), 0.3, 500);
}

const MIN_PROPAGATE_LEN = 3;
const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * A value found anywhere is PII everywhere: exact-match every detected value (NER finds included) in all
 * other segments, labels and no-NER runs too, so the same name cannot slip through in a button or label.
 */
function propagate(hits: SpanHit[], segs: Segment[]): SpanHit[] {
  const values = new Map<string, SpanHit>();
  for (const h of hits) if (h.value.trim().length >= MIN_PROPAGATE_LEN && !values.has(h.value.toLowerCase())) values.set(h.value.toLowerCase(), h);
  if (values.size === 0) return hits;
  const out = [...hits];
  for (const seg of segs) {
    const taken = out.filter((h) => h.sourceKind === seg.kind && h.sourceId === seg.id && h.field === seg.field);
    for (const [, src] of values) {
      const re = new RegExp(`(?<![\\p{L}\\p{N}])${src.value.trim().split(/\s+/).map(escRe).join('\\s+')}(?![\\p{L}\\p{N}])`, 'giu');
      for (const m of seg.text.matchAll(re)) {
        const start = m.index;
        const end = start + m[0].length;
        if (taken.some((t) => t.start < end && start < t.end)) continue;
        const hit: SpanHit = { ...src, start, end, sourceKind: seg.kind, sourceId: seg.id, field: seg.field, value: m[0] };
        taken.push(hit);
        out.push(hit);
      }
    }
  }
  return out;
}

export async function findSpans(frame: ImageBitmap, snap: PageSnapshot, goal: string, models: Models, vault: Vault = {}): Promise<SpanStage> {
  const k = cssToFrame(snap, frame.width);
  const t0 = performance.now();
  let tFaces = 0;
  let tOcr = 0;
  const [faces, ocrResult] = await Promise.all([
    detectFaces(frame, snap, k, models).then((r) => ((tFaces = performance.now() - t0), r)),
    models.ocr
      .readRegions(frame, snap.opaque.map((o) => ({ id: o.id, box: cssToImage(o.bbox, snap.dpr, k) })))
      .then((r) => ((tOcr = performance.now() - t0), r)),
  ]);

  const { lines: ocr, unread } = ocrResult;
  const segs = segmentsOf(snap, ocr, goal);
  const t1 = performance.now();
  const ruleSpans = segs.map((s) => [...findPatternPii(s.text), ...findVaultSpans(s.text, vault)]);
  const t2 = performance.now();
  const nerSpans = await models.ner.tag(segs.map((s) => s.text).join(SEP));
  const t3 = performance.now();

  const hits: SpanHit[] = [];
  segs.forEach((seg, i) => {
    const local = (seg.ner ? nerSpans : [])
      .filter((n) => n.start < seg.offset + seg.text.length && n.end > seg.offset)
      .map((n) => ({ ...n, start: Math.max(0, n.start - seg.offset), end: Math.min(seg.text.length, n.end - seg.offset) }));
    for (const s of mergeSpans([...(ruleSpans[i] ?? []), ...local])) {
      hits.push({ ...s, sourceKind: seg.kind, sourceId: seg.id, field: seg.field, value: seg.text.slice(s.start, s.end) });
    }
  });

  return {
    hits: propagate(hits, segs),
    faces,
    ocr,
    unread,
    frame: { w: frame.width, h: frame.height },
    timings: { faces: tFaces, ocr: tOcr, rules: t2 - t1, ner: t3 - t2 },
    ep: { faces: models.faces.ep, ocrDet: models.ocr.ep.det, ocrRec: models.ocr.ep.rec, ner: models.ner.ep },
  };
}

/**
 * Panel phase (pure): place every hit on the frame.
 * `runRects[i]` are CSS-px rects for the i-th `run` hit, in `stage.hits` order (from the content script).
 */
export function toDetections(stage: SpanStage, runRects: readonly Box[][], snap: PageSnapshot): Detection[] {
  const k = cssToFrame(snap, stage.frame.w);
  const toFrame = (b: Box) => cssToImage(b, snap.dpr, k);
  const bounds = stage.frame;
  const dets: Detection[] = [];
  const elHits = new Map<string, { text?: SpanHit; label?: SpanHit }>();
  let runIdx = 0;
  for (const h of stage.hits) {
    const base = { type: h.type, source: h.source, score: h.score, sourceId: h.sourceId, value: h.value };
    if (h.sourceKind === 'run') {
      for (const r of runRects[runIdx++] ?? []) dets.push({ ...base, box: toFrame(r) });
    } else if (h.sourceKind === 'ocr') {
      const line = stage.ocr[Number(h.sourceId)];
      if (!line || !line.text.length) continue;
      // Proportional fonts drift from equal-width columns: allow one character of slack each side, within the line.
      const cw = line.box.w / line.text.length;
      const x0 = Math.max(line.box.x, line.box.x + (h.start - 1) * cw);
      const x1 = Math.min(line.box.x + line.box.w, line.box.x + (h.end + 1) * cw);
      dets.push({ ...base, source: 'ocr', box: pad({ x: x0, y: line.box.y, w: x1 - x0, h: line.box.h }, 2, bounds) });
    } else if (h.sourceKind === 'element') {
      const slot = elHits.get(h.sourceId) ?? {};
      if (!slot[h.field]) slot[h.field] = h;
      elHits.set(h.sourceId, slot);
    }
  }
  // One box per element. Type priority: DOM markup, then a hit on its value, then a hit on its label.
  for (const el of snap.elements) {
    const slot = elHits.get(el.id);
    const hit = slot?.text ?? slot?.label;
    if (!el.domType && !hit) continue;
    const d: Detection = el.domType
      ? { type: el.domType, source: 'dom', score: 1, sourceId: el.id, box: toFrame(el.bbox) }
      : { type: hit!.type, source: hit!.source, score: hit!.score, sourceId: el.id, value: hit!.value, box: toFrame(el.bbox) };
    if (el.domType) {
      // Same value the payload tokenizes for this element, so image label and element text share a token.
      const value = slot?.text?.value ?? el.text;
      if (value) d.value = value;
    }
    dets.push(d);
  }
  for (const b of stage.unread) dets.push({ type: 'OTHER', source: 'ocr', score: 1, box: b });
  for (const l of stage.ocr) if (l.lowConfidence) dets.push({ type: 'OTHER', source: 'ocr', score: l.score, box: l.box });
  for (const f of stage.faces) dets.push({ type: 'FACE', source: 'face', score: f.score, box: { x: f.x, y: f.y, w: f.w, h: f.h } });
  return dets.filter((d) => d.box.w > 0 && d.box.h > 0);
}

