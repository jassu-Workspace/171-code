import type { PageSnapshot } from '../content/snapshot';
import { mergeSpans } from '../pii/merge';
import type { NerModel } from '../pii/ner';
import { findPatternPii, type PiiSpan } from '../pii/patterns';
import { cssToImage, pad, type Box } from '../shared/geometry';
import type { PiiType } from '../shared/pii-types';
import type { FaceDetector } from '../vision/faces';
import type { ScoredBox } from '../vision/nms';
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

type Segment = { kind: SpanHit['sourceKind']; id: string; field: SpanHit['field']; text: string; offset: number };

const SEP = '\n\n';

/** `scale` argument of cssToImage for this snapshot/frame pair (frame px per device px). */
export const cssToFrame = (snap: PageSnapshot, frameW: number): number => frameW / (snap.viewport[0] * snap.dpr);

function segmentsOf(snap: PageSnapshot, ocr: OcrLine[], goal: string): Segment[] {
  const segs: Omit<Segment, 'offset'>[] = [
    { kind: 'goal', id: 'goal', field: 'text', text: goal },
    { kind: 'title', id: 'title', field: 'text', text: snap.title },
  ];
  for (const r of snap.runs) segs.push({ kind: 'run', id: r.id, field: 'text', text: r.text });
  for (const e of snap.elements) {
    segs.push({ kind: 'element', id: e.id, field: 'label', text: e.label });
    segs.push({ kind: 'element', id: e.id, field: 'text', text: e.text });
  }
  ocr.forEach((l, i) => segs.push({ kind: 'ocr', id: String(i), field: 'text', text: l.text }));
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
export async function findSpans(frame: ImageBitmap, snap: PageSnapshot, goal: string, models: Models): Promise<SpanStage> {
  const k = cssToFrame(snap, frame.width);
  const t0 = performance.now();
  let tFaces = 0;
  let tOcr = 0;
  const [faces, ocr] = await Promise.all([
    models.faces.detect(frame).then((r) => ((tFaces = performance.now() - t0), r)),
    models.ocr
      .readRegions(frame, snap.opaque.map((o) => ({ id: o.id, box: cssToImage(o.bbox, snap.dpr, k) })))
      .then((r) => ((tOcr = performance.now() - t0), r)),
  ]);

  const segs = segmentsOf(snap, ocr, goal);
  const t1 = performance.now();
  const ruleSpans = segs.map((s) => findPatternPii(s.text));
  const t2 = performance.now();
  const nerSpans = await models.ner.tag(segs.map((s) => s.text).join(SEP));
  const t3 = performance.now();

  const hits: SpanHit[] = [];
  segs.forEach((seg, i) => {
    const local = nerSpans
      .filter((n) => n.start < seg.offset + seg.text.length && n.end > seg.offset)
      .map((n) => ({ ...n, start: Math.max(0, n.start - seg.offset), end: Math.min(seg.text.length, n.end - seg.offset) }));
    for (const s of mergeSpans([...(ruleSpans[i] ?? []), ...local])) {
      hits.push({ ...s, sourceKind: seg.kind, sourceId: seg.id, field: seg.field, value: seg.text.slice(s.start, s.end) });
    }
  });

  return {
    hits,
    faces,
    ocr,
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
      const cw = line.box.w / line.text.length;
      const box = { x: line.box.x + h.start * cw, y: line.box.y, w: (h.end - h.start) * cw, h: line.box.h };
      dets.push({ ...base, source: 'ocr', box: pad(box, 2, bounds) });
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
  for (const f of stage.faces) dets.push({ type: 'FACE', source: 'face', score: f.score, box: { x: f.x, y: f.y, w: f.w, h: f.h } });
  return dets.filter((d) => d.box.w > 0 && d.box.h > 0);
}

