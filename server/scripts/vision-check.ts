/**
 * vision-check — prove a model can read images before you rely on it.
 *
 * A model id tells you nothing about capability on an aggregating gateway: the
 * same name can resolve to a different upstream each call, and a text-only
 * upstream will not error, it will quietly degrade a VLM agent to DOM-only.
 *
 *   npm run vision-check                      # check the configured chain
 *   npm run vision-check -- claude-poolside   # check specific ids
 *
 * Exits non-zero if the primary model fails, so it works as a deploy gate.
 */

import 'dotenv/config';
import OpenAI from 'openai';
import { describeModel, resolveModelCandidates } from '../src/modelConfig';
import { verifyModelVision } from '../src/visionCheck';

const baseURL = process.env.ROUTER_URL;
const apiKey = process.env.ROUTER_API_KEY;

if (!baseURL || !apiKey) {
  console.error('ROUTER_URL and ROUTER_API_KEY must be set in server/.env');
  process.exit(2);
}

const requested = process.argv.slice(2).filter((a) => !a.startsWith('-'));
const primary = requested[0] ?? describeModel(process.env);
const models = requested.length > 0 ? requested : resolveModelCandidates(process.env);
const client = new OpenAI({ baseURL, apiKey });

/**
 * Set the code and let the process wind down on its own. Calling process.exit()
 * while the HTTP agent still holds a socket trips a libuv assertion on Windows.
 */
function finish(code: number): void {
  process.exitCode = code;
}

async function main(): Promise<void> {
  console.log(`\nVision self-test — ${models.length} model(s)\n${'='.repeat(60)}`);

  let primaryOk = true;
  for (const model of models) {
    const verdict = await verifyModelVision(client, model, { timeoutMs: 30_000 });
    const isPrimary = model === primary;
    console.log(
      `[${verdict.ok ? 'PASS' : 'FAIL'}] ${model}\n` +
        `       resolved : ${verdict.resolvedModel || '(n/a)'}\n` +
        `       expected : ${verdict.expectedDigit}\n` +
        `       answered : ${JSON.stringify(verdict.answer)}\n` +
        `       detail   : ${verdict.detail}\n` +
        `       latency  : ${verdict.latencyMs}ms`,
    );
    if (isPrimary && !verdict.ok) primaryOk = false;
  }

  console.log('='.repeat(60));
  if (!primaryOk) {
    console.log('\nPrimary model CANNOT read images. This agent will run DOM-only.');
    console.log('Pick a different id, or set MODEL_FALLBACKS to a chain whose first');
    console.log('entry passes. Known-good on the current gateway:');
    console.log('  ag/gemini-3.7-flash-high, claude-all-mix\n');
    finish(1);
    return;
  }

  console.log('\nPrimary model reads images. Safe to use as a VLM.\n');
}

main().catch((error: unknown) => {
  console.error('vision-check failed:', error instanceof Error ? error.message : error);
  finish(2);
});
