/**
 * bench-models — measure latency and vision reliability for a set of models.
 *
 * Single samples are not enough to choose a model: this gateway routes
 * `ag/` aliases to a shared upstream and the same id varies run to run. So we
 * take N samples per model and report the median and worst case, which is what
 * actually determines whether a step completes inside the agent's timeout.
 *
 *   npm run bench                              # bench the configured chain
 *   npm run bench -- gemini/gemini-3.7-flash    # bench specific ids
 *   npm run bench -- --runs=5 <id> [<id>...]   # more samples
 *
 * The prompt mirrors the real /api/step request: a system prompt, masked-DOM
 * text, and an image, with a JSON action schema to satisfy.
 */

import 'dotenv/config';
import OpenAI from 'openai';
import { buildDigitPng, judgeVisionAnswer, pickProbeDigit } from '../src/visionCheck';
import { resolveModelCandidates } from '../src/modelConfig';

const baseURL = process.env.ROUTER_URL;
const apiKey = process.env.ROUTER_API_KEY;
if (!baseURL || !apiKey) {
  console.error('ROUTER_URL and ROUTER_API_KEY must be set in server/.env');
  process.exit(2);
}

const args = process.argv.slice(2);
const runs = Number((args.find((a) => a.startsWith('--runs=')) ?? '--runs=3').split('=')[1] ?? 3);
const models = args.filter((a) => !a.startsWith('-'));
const targets = models.length > 0 ? models : resolveModelCandidates(process.env);
const client = new OpenAI({ baseURL, apiKey });

// A representative slice of the real system prompt: JSON-only contract plus
// grounding rules. Long enough to be representative, short enough to bench fast.
const SYSTEM_PROMPT =
  'You are a web-automation agent. Return ONLY a single valid JSON object with keys ' +
  'action, selector, id, value, thought. action MUST be one of: click, type, select, ' +
  'scroll, navigate, back, zoom, done. No markdown fences, no prose.';

interface Sample {
  latencyMs: number;
  ok: boolean;
  expected: number;
  answer: string;
  error?: string;
}

async function sample(model: string, useImage: boolean): Promise<Sample> {
  const digit = pickProbeDigit();
  const startedAt = Date.now();
  try {
    const content: Array<Record<string, unknown>> = [
      {
        type: 'text',
        text: useImage
          ? `[agent-1] <input type="text" id="search" placeholder="Search">\n\n` +
            `The image shows one large black digit on white. Reply with ONLY the digit.`
          : `Reply with ONLY the digit ${digit}.`,
      },
    ];
    if (useImage) {
      content.push({
        type: 'image_url',
        image_url: { url: `data:image/png;base64,${buildDigitPng(digit)}` },
      });
    }

    const completion = await client.chat.completions.create(
      {
        model,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content },
        ],
        max_tokens: 32,
      },
      { signal: AbortSignal.timeout(45_000) },
    );

    const latencyMs = Date.now() - startedAt;
    const answer = completion.choices?.[0]?.message?.content ?? '';
    const { ok } = judgeVisionAnswer(answer, digit);
    return { latencyMs, ok, expected: digit, answer };
  } catch (error) {
    return {
      latencyMs: Date.now() - startedAt,
      ok: false,
      expected: digit,
      answer: '',
      error: error instanceof Error ? error.message.split('\n')[0] : String(error),
    };
  }
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? Math.round((sorted[mid - 1] + sorted[mid]) / 2) : sorted[mid];
}

function finish(code: number): void {
  process.exitCode = code;
}

async function main(): Promise<void> {
  console.log(`\nModel bench — ${targets.length} model(s), ${runs} samples each`);
  console.log(`budget: the agent aborts a step at 35s, and each step may try 5 candidates\n`);
  console.log(
    `${'model'.padEnd(28)}${'vision'.padEnd(16)}${'median'.padEnd(10)}${'worst'.padEnd(9)}verdict`,
  );
  console.log('-'.repeat(78));

  for (const model of targets) {
    const samples: Sample[] = [];
    for (let i = 0; i < runs; i++) samples.push(await sample(model, true));

    const latencies = samples.map((s) => s.latencyMs);
    const seen = samples.filter((s) => s.ok).length;
    const errors = samples.find((s) => s.error)?.error;
    const med = median(latencies);
    const worst = Math.max(...latencies);
    const fitsBudget = worst < 35_000 ? 'fits 35s' : 'EXCEEDS 35s budget';

    console.log(
      model.padEnd(28) +
        `${seen}/${runs} seen`.padEnd(16) +
        `${(med / 1000).toFixed(2)}s`.padEnd(10) +
        `${(worst / 1000).toFixed(2)}s`.padEnd(9) +
        (errors ? `error: ${errors}` : fitsBudget),
    );

    // A missed sample is the signal that matters, so show exactly what happened:
    // a wrong digit means the model is guessing, a timeout means the gateway stalled.
    const misses = samples.filter((s) => !s.ok);
    for (const miss of misses) {
      const observed = miss.error
        ? `error (${(miss.latencyMs / 1000).toFixed(2)}s)`
        : `read ${JSON.stringify(miss.answer)} instead of ${miss.expected}`;
      console.log(`${' '.repeat(28)}   miss: ${observed}`);
    }
  }

  console.log('-'.repeat(78));
  console.log('Pick the fastest model that reads images in every sample.\n');
}

main().catch((error: unknown) => {
  console.error('bench failed:', error instanceof Error ? error.message : error);
  finish(2);
});
