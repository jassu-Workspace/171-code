/**
 * Vision capability self-test.
 *
 * This is a VLM agent: every step sends a redacted screenshot alongside the
 * masked DOM. If the configured model cannot read images, the agent does not
 * fail loudly — it keeps producing plausible actions from DOM text alone and
 * quietly stops seeing the page. That failure mode is invisible in a demo and
 * expensive to debug, so we test the capability explicitly.
 *
 * The probe is a synthetic PNG built in-process (no image fixture, no network
 * fetch, no dependency) showing a single large digit. The digit is randomised
 * per call so a text-only model cannot pass by luck: it would have to guess a
 * specific digit it cannot read, and if it claims it cannot see the image we
 * count that as a failure rather than a pass.
 */

import { deflateSync } from 'node:zlib';
import OpenAI from 'openai';
import { normalizeModelId } from './modelConfig';

export interface VisionVerdict {
  ok: boolean;
  model: string;
  resolvedModel: string;
  latencyMs: number;
  expectedDigit: number;
  answer: string;
  detail: string;
}

// ---------------------------------------------------------------------------
// Minimal PNG encoder (grayscale-free, truecolour 8-bit)
// ---------------------------------------------------------------------------

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const typed = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(typed));
  return Buffer.concat([length, typed, crc]);
}

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

/** Encode a width x height truecolour image. `isInk(x, y)` returns true for black. */
export function encodePng(width: number, height: number, isInk: (x: number, y: number) => boolean): string {
  const raw = Buffer.alloc(height * (width * 3 + 1));
  let offset = 0;
  for (let y = 0; y < height; y++) {
    raw[offset++] = 0; // filter type: none
    for (let x = 0; x < width; x++) {
      const value = isInk(x, y) ? 0 : 255;
      raw[offset++] = value;
      raw[offset++] = value;
      raw[offset++] = value;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: truecolour
  ihdr[10] = 0; // deflate
  ihdr[11] = 0; // adaptive filtering
  ihdr[12] = 0; // no interlace

  return Buffer.concat([
    PNG_SIGNATURE,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', deflateSync(raw)),
    pngChunk('IEND', Buffer.alloc(0)),
  ]).toString('base64');
}

// ---------------------------------------------------------------------------
// Probe image: a large digit drawn as thick strokes
// ---------------------------------------------------------------------------

const PROBE_WIDTH = 320;
const PROBE_HEIGHT = 280;
const STROKE = 20;
const MARGIN = 20;

/**
 * Seven-segment style segments, scaled into the canvas. Index order is
 * top, top-left, top-right, middle, bottom-left, bottom-right, bottom.
 */
const SEGMENTS: Record<string, Array<[number, number, number, number]>> = {
  // x0, y0, x1, y1
  0: [[40, 10, 260, 40], [40, 10, 70, 140], [230, 10, 260, 140], [40, 150, 70, 270], [230, 150, 260, 270], [40, 250, 260, 270]],
  1: [[230, 10, 260, 140], [230, 150, 260, 270]],
  2: [[40, 10, 260, 40], [230, 10, 260, 140], [40, 130, 260, 160], [40, 150, 70, 270], [40, 250, 260, 270]],
  3: [[40, 10, 260, 40], [230, 10, 260, 140], [40, 130, 260, 160], [230, 150, 260, 270], [40, 250, 260, 270]],
  4: [[40, 10, 70, 140], [230, 10, 260, 140], [40, 130, 260, 160], [230, 150, 260, 270]],
  5: [[40, 10, 260, 40], [40, 10, 70, 140], [40, 130, 260, 160], [230, 150, 260, 270], [40, 250, 260, 270]],
  6: [[40, 10, 260, 40], [40, 10, 70, 140], [40, 130, 260, 160], [40, 150, 70, 270], [230, 150, 260, 270], [40, 250, 260, 270]],
  7: [[40, 10, 260, 40], [230, 10, 260, 140], [230, 150, 260, 270]],
  8: [[40, 10, 260, 40], [40, 10, 70, 140], [230, 10, 260, 140], [40, 130, 260, 160], [40, 150, 70, 270], [230, 150, 260, 270], [40, 250, 260, 270]],
  9: [[40, 10, 260, 40], [40, 10, 70, 140], [230, 10, 260, 140], [40, 130, 260, 160], [230, 150, 260, 270], [40, 250, 260, 270]],
};

function scaleX(value: number): number {
  return MARGIN + (value / 300) * (PROBE_WIDTH - 2 * MARGIN);
}
function scaleY(value: number): number {
  return (value / 280) * PROBE_HEIGHT;
}

export function buildDigitPng(digit: number): string {
  const bars = SEGMENTS[String(digit)];
  if (!bars) throw new Error(`buildDigitPng: unsupported digit ${digit}`);
  const pad = STROKE;
  return encodePng(PROBE_WIDTH, PROBE_HEIGHT, (x, y) =>
    bars.some(([x0, y0, x1, y1]) => {
      const left = scaleX(Math.min(x0, x1)) - pad;
      const right = scaleX(Math.max(x0, x1)) + pad;
      const top = scaleY(Math.min(y0, y1)) - pad;
      const bottom = scaleY(Math.max(y0, y1)) + pad;
      return x >= left && x <= right && y >= top && y <= bottom;
    }),
  );
}

export function pickProbeDigit(random: () => number = Math.random): number {
  return Math.floor(random() * 10) % 10;
}

// ---------------------------------------------------------------------------
// Verification
// ---------------------------------------------------------------------------

const REFUSAL_MARKERS = [
  'cannot see',
  "can't see",
  'do not see',
  "don't see",
  'no image',
  'image is missing',
  'not attached',
  'no file',
  'unable to view',
  'cannot view',
];

export function judgeVisionAnswer(answer: string, expectedDigit: number): { ok: boolean; detail: string } {
  const text = (answer ?? '').toLowerCase();
  if (REFUSAL_MARKERS.some((marker) => text.includes(marker))) {
    return { ok: false, detail: 'model reported it cannot see the image' };
  }
  const digits: string[] = text.match(/\d/g) ?? [];
  if (digits.length === 0) {
    return { ok: false, detail: 'model returned no digit' };
  }
  if (!digits.includes(String(expectedDigit))) {
    return { ok: false, detail: `model read the wrong digit (saw ${digits.join('')})` };
  }
  return { ok: true, detail: 'model read the probe digit' };
}

export async function verifyModelVision(
  client: OpenAI,
  model: string,
  options: { timeoutMs?: number; digit?: number } = {},
): Promise<VisionVerdict> {
  const timeoutMs = options.timeoutMs ?? 20_000;
  const digit = options.digit ?? pickProbeDigit();
  const image = buildDigitPng(digit);
  const startedAt = Date.now();
  const effectiveModel = normalizeModelId(model);

  try {
    const completion = await client.chat.completions.create(
      {
        model: effectiveModel,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'The image shows one large black digit on a white background. Reply with only that digit.',
              },
              { type: 'image_url', image_url: { url: `data:image/png;base64,${image}` } },
            ],
          },
        ],
        max_tokens: 16,
        ...({ thinking: { type: 'disabled' }, reasoning_effort: 'none' } as any),
      } as any,
      { signal: AbortSignal.timeout(timeoutMs) },
    );

    const latencyMs = Date.now() - startedAt;
    const answer = completion.choices?.[0]?.message?.content ?? '';
    const { ok, detail } = judgeVisionAnswer(answer, digit);
    return {
      ok,
      model,
      resolvedModel: completion.model ?? model,
      latencyMs,
      expectedDigit: digit,
      answer,
      detail,
    };
  } catch (error) {
    return {
      ok: false,
      model,
      resolvedModel: '',
      latencyMs: Date.now() - startedAt,
      expectedDigit: digit,
      answer: '',
      detail: error instanceof Error ? error.message : String(error),
    };
  }
}
