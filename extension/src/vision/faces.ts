import { clampToBounds, type Box } from '../shared/geometry';
import { RAW_0_255, toCHW, type Source } from './image';
import { nms, type ScoredBox } from './nms';
import { createSession, ort, run, type Ep } from './runtime';

const SIDE = 640;
const MAX_UPSCALE = 2;
const STRIDES = [8, 16, 32] as const;
const SCORE_THR = 0.6;
const NMS_IOU = 0.3;
const TOP_K = 500;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** YuNet (OpenCV Zoo, 2023mar) face detector. */
export class FaceDetector {
  private constructor(
    private readonly session: ort.InferenceSession,
    readonly ep: Ep,
    readonly bytes: number,
  ) {}

  static async load(modelBase: string): Promise<FaceDetector> {
    const { session, ep, bytes } = await createSession(`${modelBase}faces/face_detection_yunet_2023mar.onnx`, ['webgpu', 'wasm']);
    for (const s of STRIDES) {
      for (const k of ['cls', 'obj', 'bbox']) {
        if (!session.outputNames.includes(`${k}_${s}`)) throw new Error(`YuNet output ${k}_${s} missing: ${session.outputNames.join(',')}`);
      }
    }
    return new FaceDetector(session, ep, bytes);
  }

  /** Faces in `img`, or only inside `region` (image px) at up to 2× its native resolution. */
  async detect(img: Source, region?: Box): Promise<ScoredBox[]> {
    const r = region ?? { x: 0, y: 0, w: img.width, h: img.height };
    // The 2023mar export has a fixed 640×640 input: letterbox into it (top-left, zero pad).
    const k = Math.min(SIDE / Math.max(r.w, r.h), MAX_UPSCALE);
    const drawW = Math.max(1, Math.round(r.w * k));
    const drawH = Math.max(1, Math.round(r.h * k));
    const W = SIDE;
    const H = SIDE;
    const data = toCHW(img, W, H, { order: 'BGR', ...RAW_0_255, drawW, drawH }, r);
    const out = await run(this.session, { [this.session.inputNames[0]!]: new ort.Tensor('float32', data, [1, 3, H, W]) });
    const sx = r.w / drawW;
    const sy = r.h / drawH;
    const found: ScoredBox[] = [];
    for (const s of STRIDES) {
      const cls = out[`cls_${s}`]!.data as Float32Array;
      const obj = out[`obj_${s}`]!.data as Float32Array;
      const bbox = out[`bbox_${s}`]!.data as Float32Array;
      const cols = W / s;
      for (let i = 0; i < cls.length; i++) {
        const score = Math.sqrt(clamp01(cls[i]!) * clamp01(obj[i]!));
        if (score < SCORE_THR) continue;
        const row = Math.floor(i / cols);
        const col = i % cols;
        const cx = (col + bbox[i * 4]!) * s;
        const cy = (row + bbox[i * 4 + 1]!) * s;
        const w = Math.exp(bbox[i * 4 + 2]!) * s;
        const h = Math.exp(bbox[i * 4 + 3]!) * s;
        found.push({ x: (cx - w / 2) * sx, y: (cy - h / 2) * sy, w: w * sx, h: h * sy, score });
      }
    }
    return nms(found, NMS_IOU, TOP_K).map((b) => {
      const c = clampToBounds(b, { w: r.w, h: r.h });
      return { x: c.x + r.x, y: c.y + r.y, w: c.w, h: c.h, score: b.score };
    });
  }
}
