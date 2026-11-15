#!/usr/bin/env node
// Downloads the pinned on-device models into extension/public/models/<role>/ and verifies SHA-256.
// Re-runs skip files whose hash already matches. Exits non-zero on any mismatch.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'extension', 'public', 'models');

/** role, repo, revision, file, sha256 */
const FILES = [
  ['faces', 'opencv/face_detection_yunet', '3cc26e7f1014a5ee5d74a42acee58bafc9d0a310', 'face_detection_yunet_2023mar.onnx', '8f2383e4dd3cfbb4553ea8718107fc0423210dc964f9f4280604804ed2552fa4'],
  // Test-only asset (not shipped): YuNet's own example photo, used by faces.browser.test.ts.
  ['test-assets', 'opencv/face_detection_yunet', '3cc26e7f1014a5ee5d74a42acee58bafc9d0a310', 'example_outputs/largest_selfie.jpg', 'ab8413ad9bb4f53068f4fb63c6747e5989991dd02241c923d5595b614ecf2bf6'],
  ['ocr-det', 'PaddlePaddle/PP-OCRv5_mobile_det_onnx', 'e6f4fa85f00e168c862bc462aebca69eef9b3d3d', 'inference.onnx', 'a431985659dc921974177a95adcfbb90fd9e51989a5e04d70d0b75f597b6e61d'],
  ['ocr-rec', 'PaddlePaddle/PP-OCRv5_mobile_rec_onnx', 'ed152b8b495f84de93cda5709d768548a9127622', 'inference.onnx', 'da72dc72ca4dc220df0dfde68c1dedc31c58d3e76a25871122e5056227d50092'],
  ['ocr-rec', 'PaddlePaddle/PP-OCRv5_mobile_rec_onnx', 'ed152b8b495f84de93cda5709d768548a9127622', 'inference.yml', '5dfeb2777f6d0db8177d8128a8acfcf6e6276dc4ac73ea3bf0dc06d6a5e85d8e'],
  ['ner', 'onnx-community/bert-small-pii-detection-ONNX', '6cb4e77c2b2c7f81e731b88cffa9b7a6fc675a4c', 'onnx/model_int8.onnx', '40e94266f077c088d3dda3e12fe7be8faa1cae862c3e3fe84b799439c509095a'],
  ['ner', 'onnx-community/bert-small-pii-detection-ONNX', '6cb4e77c2b2c7f81e731b88cffa9b7a6fc675a4c', 'tokenizer.json', 'd241a60d5e8f04cc1b2b3e9ef7a4921b27bf526d9f6050ab90f9267a1f9e5c66'],
  ['ner', 'onnx-community/bert-small-pii-detection-ONNX', '6cb4e77c2b2c7f81e731b88cffa9b7a6fc675a4c', 'tokenizer_config.json', 'e711904cac23112776b678356ccf702cf934babaa01125f698ac43bf9ad38e73'],
  ['ner', 'onnx-community/bert-small-pii-detection-ONNX', '6cb4e77c2b2c7f81e731b88cffa9b7a6fc675a4c', 'config.json', '0e4a9201c26b524b3b406dce8b2e1ccc178680775f9c579c351af1d9e3cc0ed7'],
];

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

async function existingHash(path) {
  try {
    return sha256(await readFile(path));
  } catch {
    return null;
  }
}

/** `character_dict:` list from PaddleOCR inference.yml → array of chars. */
function parseCharDict(yml) {
  const lines = yml.split(/\r?\n/);
  const start = lines.findIndex((l) => l.trim() === 'character_dict:');
  if (start < 0) throw new Error('character_dict not found in inference.yml');
  const chars = [];
  for (const line of lines.slice(start + 1)) {
    if (!line.startsWith('  - ')) break;
    let v = line.slice(4);
    if (v.startsWith("'") && v.endsWith("'") && v.length >= 2) v = v.slice(1, -1).replace(/''/g, "'");
    else if (v.startsWith('"') && v.endsWith('"')) v = JSON.parse(v);
    chars.push(v);
  }
  return chars;
}

const manifest = [];
let failed = false;
for (const [role, repo, rev, file, want] of FILES) {
  const dest = join(OUT, role, basename(file));
  await mkdir(dirname(dest), { recursive: true });
  let have = await existingHash(dest);
  if (have !== want) {
    const url = `https://huggingface.co/${repo}/resolve/${rev}/${file}`;
    process.stdout.write(`fetch ${url}\n`);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    have = sha256(buf);
    if (have !== want) {
      console.error(`SHA-256 mismatch for ${role}/${file}: got ${have}, want ${want}`);
      failed = true;
      continue;
    }
    await writeFile(dest, buf);
  }
  const bytes = (await readFile(dest)).length;
  manifest.push({ role, file: basename(file), sha256: want, bytes });
}
if (failed) process.exit(1);

const dict = parseCharDict(await readFile(join(OUT, 'ocr-rec', 'inference.yml'), 'utf8'));
await writeFile(join(OUT, 'ocr-rec', 'dict.json'), JSON.stringify(dict));
await writeFile(join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2));
const total = manifest.filter((m) => m.file.endsWith('.onnx')).reduce((s, m) => s + m.bytes, 0);
console.log(`ok: ${manifest.length} files, ${dict.length} OCR chars, onnx total ${(total / 1e6).toFixed(2)} MB`);
