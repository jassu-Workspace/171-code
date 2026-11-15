import type { Box } from '../shared/geometry';
import type { Source } from './image';
import { detectText } from './ocr-det';
import { recognize } from './ocr-rec';
import { createSession, type Ep, type ort } from './runtime';

/** `lowConfidence`: recognizer unsure; the line is boxed whole and its text is not scanned. */
export type OcrLine = { text: string; box: Box; score: number; regionId: string; lowConfidence: boolean };
/** `unread`: opaque regions skipped by the size/count caps. They are boxed whole (fail closed). */
export type OcrResult = { lines: OcrLine[]; unread: Box[] };

const MIN_W = 24;
const MIN_H = 12;
const MAX_REGIONS = 40;
const MIN_REC_SCORE = 0.5;

/** PP-OCRv5 mobile det + rec, run only on opaque regions the DOM cannot read. */
export class Ocr {
  /** Regions dropped by the size/count caps in the last call (for metrics). */
  skipped = 0;

  private constructor(
    private readonly det: ort.InferenceSession,
    private readonly rec: ort.InferenceSession,
    private readonly dict: readonly string[],
    readonly ep: { det: Ep; rec: Ep },
    readonly bytes: number,
  ) {}

  static async load(modelBase: string): Promise<Ocr> {
    const [det, rec, dict] = await Promise.all([
      createSession(`${modelBase}ocr-det/inference.onnx`, ['webgpu', 'wasm']),
      createSession(`${modelBase}ocr-rec/inference.onnx`, ['webgpu', 'wasm']),
      fetch(`${modelBase}ocr-rec/dict.json`).then(async (r) => {
        if (!r.ok) throw new Error(`ocr-rec/dict.json: HTTP ${r.status}`);
        return (await r.json()) as string[];
      }),
    ]);
    return new Ocr(det.session, rec.session, dict, { det: det.ep, rec: rec.ep }, det.bytes + rec.bytes);
  }

  async readRegions(img: Source, regions: readonly { id: string; box: Box }[]): Promise<OcrResult> {
    const usable = regions.filter((r) => r.box.w >= MIN_W && r.box.h >= MIN_H);
    const picked = [...usable].sort((a, b) => b.box.w * b.box.h - a.box.w * a.box.h).slice(0, MAX_REGIONS);
    this.skipped = regions.length - picked.length;
    const pickedIds = new Set(picked.map((r) => r.id));
    const unread = regions.filter((r) => !pickedIds.has(r.id)).map((r) => r.box);
    const lines: OcrLine[] = [];
    for (const r of picked) {
      const boxes = await detectText(this.det, img, r.box);
      if (boxes.length === 0) continue;
      const texts = await recognize(this.rec, this.dict, img, boxes);
      boxes.forEach((b, i) => {
        const t = texts[i];
        if (t) lines.push({ text: t.text, box: { x: b.x, y: b.y, w: b.w, h: b.h }, score: t.score, regionId: r.id, lowConfidence: !t.text || t.score < MIN_REC_SCORE });
      });
    }
    return { lines: lines.sort((a, b) => a.box.y - b.box.y || a.box.x - b.box.x), unread };
  }
}
