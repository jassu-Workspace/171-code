import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { deflateSync, inflateSync } from 'node:zlib';
import {
  buildDigitPng,
  encodePng,
  judgeVisionAnswer,
  pickProbeDigit,
} from '../src/visionCheck.ts';

function decodePngSize(base64: string): { width: number; height: number; pixels: number } {
  const buf = Buffer.from(base64, 'base64');
  assert.deepEqual(
    [...buf.subarray(0, 8)],
    [137, 80, 78, 71, 13, 10, 26, 10],
    'must start with the PNG signature',
  );

  // Walk the chunk list to IHDR and the first IDAT.
  let offset = 8;
  let width = 0;
  let height = 0;
  let idat = Buffer.alloc(0);
  while (offset < buf.length) {
    const length = buf.readUInt32BE(offset);
    const type = buf.subarray(offset + 4, offset + 8).toString('ascii');
    const data = buf.subarray(offset + 8, offset + 8 + length);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
    }
    if (type === 'IDAT') {
      idat = Buffer.concat([idat, data]);
    }
    offset += 12 + length;
    if (type === 'IEND') break;
  }

  const raw = inflateSync(idat);
  return { width, height, pixels: raw.length };
}

describe('encodePng', () => {
  test('produces a structurally valid PNG with the requested geometry', () => {
    const b64 = encodePng(16, 12, () => true);
    const { width, height, pixels } = decodePngSize(b64);
    assert.equal(width, 16);
    assert.equal(height, 12);
    // 1 filter byte per row + 3 bytes per pixel.
    assert.equal(pixels, 12 * (16 * 3 + 1));
  });

  test('encodes a 2x2 image whose pixels round-trip through deflate', () => {
    const b64 = encodePng(2, 2, (x, y) => (x + y) % 2 === 0);
    const buf = Buffer.from(b64, 'base64');

    let offset = 8;
    let idat = Buffer.alloc(0);
    while (offset < buf.length) {
      const length = buf.readUInt32BE(offset);
      const type = buf.subarray(offset + 4, offset + 8).toString('ascii');
      if (type === 'IDAT') idat = Buffer.concat([idat, buf.subarray(offset + 8, offset + 8 + length)]);
      offset += 12 + length;
      if (type === 'IEND') break;
    }

    const raw = inflateSync(idat);
    // Layout per row: 1 filter byte, then 3 bytes per pixel.
    const pixel00 = [raw[1], raw[2], raw[3]]; // (x=0, y=0) -> ink
    const pixel10 = [raw[4], raw[5], raw[6]]; // (x=1, y=0) -> background
    assert.deepEqual(pixel00, [0, 0, 0], 'ink pixel is black');
    assert.deepEqual(pixel10, [255, 255, 255], 'background pixel is white');
  });

  test('is deterministic so the same digit always yields the same bytes', () => {
    assert.equal(encodePng(8, 8, (x) => x % 2 === 0), encodePng(8, 8, (x) => x % 2 === 0));
  });
});

describe('buildDigitPng', () => {
  test('renders every digit as a valid 320x280 image', () => {
    for (let digit = 0; digit <= 9; digit++) {
      const { width, height } = decodePngSize(buildDigitPng(digit));
      assert.equal(width, 320, `digit ${digit} width`);
      assert.equal(height, 280, `digit ${digit} height`);
    }
  });

  test('rejects digits outside 0-9', () => {
    assert.throws(() => buildDigitPng(10), /unsupported digit/);
    assert.throws(() => buildDigitPng(-1), /unsupported digit/);
  });

  test('renders every digit to a distinct image', () => {
    // Compare the encoded pixels, not the ink count: segments are drawn as
    // full-width rectangles, so 2, 3 and 5 all cover the same number of pixels
    // while being clearly different glyphs. 0 once collided with 8 because 0
    // wrongly included the middle segment, which made a correct model look
    // blind — a byte-level distinctness check is the guard for that class of bug.
    const seen = new Map<string, number>();
    for (let digit = 0; digit <= 9; digit++) {
      const image = buildDigitPng(digit);
      const prior = seen.get(image);
      assert.equal(prior, undefined, `digits ${prior} and ${digit} render identically`);
      seen.set(image, digit);
    }
    assert.equal(seen.size, 10);
  });

  test('draws 0 without a middle bar and 8 with one', () => {
    // Each segment is a filled rectangle, so the left and right verticals are ink
    // on the centre line for every digit. Sample only the interior between them
    // (x in 120..200) to isolate the middle bar.
    const interiorCentreInk = (digit: number): number => {
      const buf = Buffer.from(buildDigitPng(digit), 'base64');
      let offset = 8;
      let idat = Buffer.alloc(0);
      while (offset < buf.length) {
        const length = buf.readUInt32BE(offset);
        const type = buf.subarray(offset + 4, offset + 8).toString('ascii');
        if (type === 'IDAT') idat = Buffer.concat([idat, buf.subarray(offset + 8, offset + 8 + length)]);
        offset += 12 + length;
        if (type === 'IEND') break;
      }
      const raw = inflateSync(idat);
      const width = 320;
      const rowStart = 1 + Math.floor(280 / 2) * (width * 3 + 1);
      let ink = 0;
      for (let x = 120; x < 200; x++) if (raw[rowStart + x * 3] === 0) ink++;
      return ink;
    };

    assert.equal(interiorCentreInk(0), 0, '0 must not have a middle bar');
    assert.equal(interiorCentreInk(8), 80, '8 must have a full middle bar');
  });
});

describe('pickProbeDigit', () => {
  test('stays within 0-9 across the full random range', () => {
    for (const value of [0, 0.099, 0.1, 0.5, 0.999, 0.9999]) {
      const digit = pickProbeDigit(() => value);
      assert.ok(digit >= 0 && digit <= 9, `random ${value} produced ${digit}`);
    }
  });
});

describe('judgeVisionAnswer', () => {
  test('passes when the expected digit is read', () => {
    assert.equal(judgeVisionAnswer('7', 7).ok, true);
    assert.equal(judgeVisionAnswer('The digit is 3.', 3).ok, true);
  });

  test('fails when the model refuses to look at the image', () => {
    for (const refusal of [
      "I cannot see images",
      "I don't see any image in our conversation",
      'The image is missing',
      'no file was attached',
      'unable to view the image',
    ]) {
      const verdict = judgeVisionAnswer(refusal, 7);
      assert.equal(verdict.ok, false, refusal);
      assert.match(verdict.detail, /cannot see/);
    }
  });

  test('fails when the model reads a different digit', () => {
    const verdict = judgeVisionAnswer('1', 7);
    assert.equal(verdict.ok, false);
    assert.match(verdict.detail, /wrong digit/);
  });

  test('fails when the model returns no digit at all', () => {
    const verdict = judgeVisionAnswer('A single numeral.', 7);
    assert.equal(verdict.ok, false);
    assert.match(verdict.detail, /no digit/);
  });
});
