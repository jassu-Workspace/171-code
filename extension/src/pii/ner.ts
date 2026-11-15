import { Tokenizer } from '@huggingface/tokenizers';
import type { PiiType } from '../shared/pii-types';
import { createSession, ort, run, type Ep } from '../vision/runtime';
import { PII_CONFIG } from './config';
import type { PiiSpan } from './patterns';

const MAX_SUBTOKENS = 510;
const STRIDE_WORDS = 64;

/** Model entity → our PiiType; null = not PII for this prototype. */
const LABEL_MAP: Record<string, PiiType | null> = {
  PERSON: 'PERSON', EMAIL_ADDRESS: 'EMAIL', PHONE_NUMBER: 'PHONE', CREDIT_CARD: 'CARD', LOCATION: 'ADDRESS',
  IP_ADDRESS: 'IP', PASSWORD: 'PASSWORD', US_SSN: 'OTHER', US_PASSPORT: 'OTHER', US_DRIVER_LICENSE: 'OTHER',
  US_ITIN: 'OTHER', US_BANK_NUMBER: 'OTHER', IBAN_CODE: 'OTHER', FINANCIAL: 'OTHER',
};

type Word = { start: number; end: number; ids: number[] };
type WordLabel = { entity: string | null; begin: boolean; prob: number };

function preTokenize(text: string): { start: number; end: number; text: string }[] {
  return Array.from(text.matchAll(/[\p{L}\p{N}\p{M}]+|[^\s\p{L}\p{N}\p{M}]/gu), (m) => ({
    start: m.index, end: m.index + m[0].length, text: m[0],
  }));
}

export class NerModel {
  private constructor(
    private readonly tokenizer: Tokenizer,
    private readonly session: ort.InferenceSession,
    private readonly id2label: Record<string, string>,
    private readonly ids: { cls: number; sep: number; unk: number },
    readonly ep: Ep,
    readonly bytes: number,
  ) {}

  /** `modelBase` contains `ner/{model_int8.onnx,tokenizer.json,tokenizer_config.json,config.json}`. */
  static async load(modelBase: string): Promise<NerModel> {
    const get = async (f: string): Promise<unknown> => {
      const r = await fetch(`${modelBase}ner/${f}`);
      if (!r.ok) throw new Error(`ner/${f}: HTTP ${r.status}`);
      return r.json();
    };
    const [tokJson, tokCfg, cfg] = await Promise.all([get('tokenizer.json'), get('tokenizer_config.json'), get('config.json')]);
    const tokenizer = new Tokenizer(tokJson as never, tokCfg as never);
    const id = (t: string) => {
      const v = tokenizer.token_to_id(t);
      if (v === undefined) throw new Error(`tokenizer has no ${t}`);
      return v;
    };
    // int8 kernels are slow or missing on the WebGPU EP; text NER is small, so it stays on WASM.
    const { session, ep, bytes } = await createSession(`${modelBase}ner/model_int8.onnx`, ['wasm']);
    const id2label = (cfg as { id2label: Record<string, string> }).id2label;
    return new NerModel(tokenizer, session, id2label, { cls: id('[CLS]'), sep: id('[SEP]'), unk: id('[UNK]') }, ep, bytes);
  }

  async tag(text: string): Promise<PiiSpan[]> {
    const words: Word[] = preTokenize(text).map((w) => {
      const ids = this.tokenizer.encode(w.text, { add_special_tokens: false }).ids;
      return { start: w.start, end: w.end, ids: ids.length > 0 ? ids : [this.ids.unk] };
    });
    if (words.length === 0) return [];
    const labels: WordLabel[] = new Array<WordLabel>(words.length);

    let start = 0;
    while (start < words.length) {
      let end = start;
      let count = 0;
      while (end < words.length && count + words[end]!.ids.length <= MAX_SUBTOKENS) count += words[end++]!.ids.length;
      if (end === start) end = start + 1; // a single word longer than the window: truncated below
      const chunk = await this.runChunk(words.slice(start, end));
      // Overlapping words take the later chunk's label only past half the stride (more left context).
      const from = start === 0 ? 0 : Math.min(end - start, STRIDE_WORDS / 2);
      for (let i = from; i < chunk.length; i++) labels[start + i] = chunk[i]!;
      if (end >= words.length) break;
      start = Math.max(end - STRIDE_WORDS, start + 1);
    }
    return this.group(words, labels);
  }

  private async runChunk(words: Word[]): Promise<WordLabel[]> {
    const ids: number[] = [this.ids.cls];
    const firstPos: number[] = [];
    for (const w of words) {
      firstPos.push(ids.length);
      ids.push(...w.ids.slice(0, MAX_SUBTOKENS - (ids.length - 1)));
      if (ids.length - 1 >= MAX_SUBTOKENS) break;
    }
    ids.push(this.ids.sep);
    const n = ids.length;
    const feeds: Record<string, ort.Tensor> = {
      input_ids: new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, n]),
      attention_mask: new ort.Tensor('int64', new BigInt64Array(n).fill(1n), [1, n]),
    };
    if (this.session.inputNames.includes('token_type_ids')) {
      feeds.token_type_ids = new ort.Tensor('int64', new BigInt64Array(n), [1, n]);
    }
    const out = await run(this.session, feeds);
    const logits = out[this.session.outputNames[0]!]!;
    const data = logits.data as Float32Array;
    const numLabels = logits.dims[2]!;
    return words.map((_, i) => {
      const pos = firstPos[i];
      if (pos === undefined || pos >= n - 1) return { entity: null, begin: false, prob: 0 };
      const row = data.subarray(pos * numLabels, (pos + 1) * numLabels);
      let max = -Infinity;
      let arg = 0;
      for (let k = 0; k < numLabels; k++) if (row[k]! > max) [max, arg] = [row[k]!, k];
      let sum = 0;
      for (let k = 0; k < numLabels; k++) sum += Math.exp(row[k]! - max);
      const label = this.id2label[String(arg)] ?? 'O';
      if (label === 'O') return { entity: null, begin: false, prob: 1 / sum };
      return { entity: label.slice(2), begin: label.startsWith('B-'), prob: 1 / sum };
    });
  }

  private group(words: Word[], labels: WordLabel[]): PiiSpan[] {
    const spans: PiiSpan[] = [];
    let cur: { entity: string; start: number; end: number; probs: number[] } | null = null;
    const flush = () => {
      if (!cur) return;
      const type = LABEL_MAP[cur.entity] ?? null;
      const score = cur.probs.reduce((a, b) => a + b, 0) / cur.probs.length;
      if (type && score >= PII_CONFIG.nerThreshold) spans.push({ start: cur.start, end: cur.end, type, score, source: 'ner' });
      cur = null;
    };
    words.forEach((w, i) => {
      const l = labels[i];
      if (!l?.entity) return flush();
      if (cur && cur.entity === l.entity && !l.begin) {
        cur.end = w.end;
        cur.probs.push(l.prob);
        return;
      }
      flush();
      cur = { entity: l.entity, start: w.start, end: w.end, probs: [l.prob] };
    });
    flush();
    return spans;
  }
}
