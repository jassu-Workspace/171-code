import { PII_CONFIG } from '../pii/config';
import { pad } from '../shared/geometry';
import type { Redaction } from '../shared/step';
import type { Detection } from '../worker/analyze';
import type { TokenMap } from './tokens';

export type RedactedFrame = {
  jpeg: Blob;
  /** Unredacted copy at the same size. On-device inspection only; never sent. */
  original: Blob;
  redactions: Redaction[];
  /** Output px per frame px (≤ 1). */
  scale: number;
  width: number;
  height: number;
};

const JPEG_QUALITY = 0.8;
const strip = (t: string) => t.slice(1, -1);

/**
 * Downscale to ≤ maxWidth, then paint every detection solid black with its token label.
 * Solid fill, not blur: blur is partly reversible.
 */
export async function redactImage(frame: ImageBitmap, dets: readonly Detection[], tokens: TokenMap, maxWidth = 1280): Promise<RedactedFrame> {
  const scale = Math.min(1, maxWidth / frame.width);
  const width = Math.round(frame.width * scale);
  const height = Math.round(frame.height * scale);
  const canvas = new OffscreenCanvas(width, height);
  const g = canvas.getContext('2d');
  if (!g) throw new Error('2d context unavailable');
  g.drawImage(frame, 0, 0, width, height);
  const original = await canvas.convertToBlob({ type: 'image/jpeg', quality: JPEG_QUALITY });

  const counters = new Map<string, number>();
  const redactions: Redaction[] = [];
  g.font = '11px sans-serif';
  g.textBaseline = 'top';
  for (const d of dets) {
    const box = pad({ x: d.box.x * scale, y: d.box.y * scale, w: d.box.w * scale, h: d.box.h * scale }, PII_CONFIG.boxPadPx, { w: width, h: height });
    if (box.w <= 0 || box.h <= 0) continue;
    let name: string;
    if (d.value) {
      name = strip(tokens.tokenFor(d.value, d.type, d.sourceId ?? 'image', d.source));
    } else {
      const n = (counters.get(d.type) ?? 0) + 1;
      counters.set(d.type, n);
      name = `${d.type}_${n}`;
    }
    g.fillStyle = '#000';
    g.fillRect(box.x, box.y, box.w, box.h);
    if (box.h >= 10 && box.w >= 24) {
      g.save();
      g.beginPath();
      g.rect(box.x, box.y, box.w, box.h);
      g.clip();
      g.fillStyle = '#fff';
      g.fillText(name, box.x + 2, box.y + Math.max(0, (box.h - 11) / 2));
      g.restore();
    }
    redactions.push({
      token: name,
      type: d.type,
      bbox: [Math.round(box.x), Math.round(box.y), Math.round(box.w), Math.round(box.h)],
      source: d.source === 'face' ? 'face' : d.source === 'ocr' ? 'ocr' : 'dom',
    });
  }
  const jpeg = await canvas.convertToBlob({ type: 'image/jpeg', quality: JPEG_QUALITY });
  return { jpeg, original, redactions, scale, width, height };
}

export async function blobToBase64(b: Blob): Promise<string> {
  const bytes = new Uint8Array(await b.arrayBuffer());
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
