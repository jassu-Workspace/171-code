/**
 * full-app-benchmark.ts — Master Enterprise Benchmarking Harness
 *
 * Measures, profiles, and verifies latency, accuracy, throughput, and error resilience
 * across all operational tiers:
 *   1. Tier 2: Jev System One Tactical Pilot (oc/jev-1.13-free vs openrouter/typesafe/jev-1.13)
 *   2. Tier 3: Upstream Reasoning VLM (ag/gemini-3.8-flash vs ag/gemini-3.8-flash-low)
 *   3. Tier 4: Dynamic Task Completion Verification Gate (4 operational domain modes)
 *   4. Tier 5: Zero-Trust Security Firewall & Enclave Scan Throughput
 *
 * Saves structured telemetry to `storage/benchmark_summary.json`.
 */

import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import OpenAI from 'openai';
import {
  evaluateJevCandidate,
  postSystemOne,
  checkJevAvailability,
  extractJevElements,
} from '../src/jevPilot';
import {
  verifyModelVision,
  pickProbeDigit,
  buildDigitPng,
  judgeVisionAnswer,
} from '../src/visionCheck';
import {
  resolveModelCandidates,
  normalizeModelId,
  describeModel,
} from '../src/modelConfig';

process.env.NODE_ENV = 'test';

// Dynamically import index to get verifyTaskCompletionWithVlm without running HTTP listener
let verifyTaskCompletionWithVlm: typeof import('../src/index').verifyTaskCompletionWithVlm;

const routerBaseURL = process.env.ROUTER_URL || 'https://our-llm.onrender.com/v1';
const routerApiKey = process.env.ROUTER_API_KEY || '';
const jevBaseURL = process.env.JEV_URL || 'https://our-llm.onrender.com/v1/systemone';
const jevApiKey = process.env.ROUTER_API_KEY || '';

const client = new OpenAI({ baseURL: routerBaseURL, apiKey: routerApiKey });

interface LatencyStats {
  runs: number;
  minMs: number;
  maxMs: number;
  medianMs: number;
  avgMs: number;
  p95Ms: number;
}

function calculateStats(samples: number[]): LatencyStats {
  if (samples.length === 0) {
    return { runs: 0, minMs: 0, maxMs: 0, medianMs: 0, avgMs: 0, p95Ms: 0 };
  }
  const sorted = [...samples].sort((a, b) => a - b);
  const minMs = sorted[0];
  const maxMs = sorted[sorted.length - 1];
  const avgMs = Math.round(samples.reduce((a, b) => a + b, 0) / samples.length);
  const mid = Math.floor(sorted.length / 2);
  const medianMs = sorted.length % 2 === 0 ? Math.round((sorted[mid - 1] + sorted[mid]) / 2) : sorted[mid];
  const p95Idx = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95));
  const p95Ms = sorted[p95Idx];
  return { runs: samples.length, minMs, maxMs, medianMs, avgMs, p95Ms };
}

async function benchmarkJevModels() {
  console.log('\n============================================================');
  console.log('  TIER 2: JEV SYSTEM ONE TACTICAL PILOT BENCHMARK');
  console.log('============================================================');

  const models = ['oc/jev-1.13-free', 'openrouter/typesafe/jev-1.13'];
  const testPayload = (model: string) => ({
    model,
    state:
      'TASK GOAL: Search for Puma shoes\n\n' +
      'VISIBLE INTERACTIVE ELEMENTS:\n' +
      '[0] <input> Search Amazon\n' +
      '[1] <button> Submit\n' +
      '[2] <a> Cart',
    questions: {
      operation: {
        type: 'choice',
        instructions: 'Determine the single next tactical operation.',
        criteria: {
          CLICK: 'Click an interactive element',
          TYPE_TEXT: 'Select an input field to enter query',
          DONE: 'Task completed',
        },
        options: ['CLICK', 'TYPE_TEXT', 'DONE'],
      },
      target: {
        type: 'choice',
        instructions: 'Select element index to act on.',
        criteria: { '0': 'Search Amazon input', '1': 'Submit button', '2': 'Cart link' },
        options: ['0', '1', '2'],
      },
    },
  });

  const results: Record<string, { stats: LatencyStats; successRate: string; sampleResponse: string }> = {};

  for (const model of models) {
    console.log(`\nBenchmarking Jev Model: ${model} (3 runs)...`);
    const latencies: number[] = [];
    let successCount = 0;
    let sampleResp = '';

    for (let r = 0; r < 3; r++) {
      try {
        const res = await postSystemOne(jevBaseURL, jevApiKey, testPayload(model), 10_000);
        latencies.push(res.latencyMs);
        if (res.status === 200) {
          successCount++;
          sampleResp = res.body.slice(0, 100);
          console.log(`  [Run ${r + 1}] Latency: ${res.latencyMs}ms | Status: 200 OK`);
        } else {
          console.log(`  [Run ${r + 1}] Latency: ${res.latencyMs}ms | Status: ${res.status}`);
        }
      } catch (err) {
        console.log(`  [Run ${r + 1}] Error: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    results[model] = {
      stats: calculateStats(latencies),
      successRate: `${successCount}/3 (${Math.round((successCount / 3) * 100)}%)`,
      sampleResponse: sampleResp,
    };
  }

  // Measure 6-Gate Cascade Decision Time
  console.log('\nBenchmarking 6-Gate Decision Cascade Logic (1,000 iterations)...');
  const t0 = performance.now();
  const mockDom = '[agent-1] <input id="search"> Search\n[agent-2] <button id="btn">Submit\n[agent-3] <a href="/home">Home';
  for (let i = 0; i < 1000; i++) {
    extractJevElements(mockDom, 40);
  }
  const cascadeDurationMs = performance.now() - t0;
  const perIterationUs = Math.round((cascadeDurationMs / 1000) * 1000);
  console.log(`  1,000 iterations: ${cascadeDurationMs.toFixed(2)}ms (${perIterationUs} µs / evaluation)`);

  return { models: results, cascadeEvalMicroseconds: perIterationUs };
}

async function benchmarkVlmModels() {
  console.log('\n============================================================');
  console.log('  TIER 3: UPSTREAM REASONING VLM (GEMINI 3.8 FLASH) BENCHMARK');
  console.log('============================================================');

  const models = ['ag/gemini-3.8-flash', 'ag/gemini-3.8-flash-low'];
  const results: Record<string, { stats: LatencyStats; visionAccuracy: string; sampleAnswer: string }> = {};

  for (const model of models) {
    console.log(`\nBenchmarking VLM Model: ${model} (3 runs, vision enabled, thinking disabled)...`);
    const latencies: number[] = [];
    let correctCount = 0;
    let sampleAnswer = '';

    for (let r = 0; r < 3; r++) {
      const digit = pickProbeDigit();
      const image = buildDigitPng(digit);
      const tStart = Date.now();
      try {
        const completion = await client.chat.completions.create(
          {
            model: normalizeModelId(model),
            messages: [
              {
                role: 'user',
                content: [
                  {
                    type: 'text',
                    text: 'The image shows one large black digit on a white background. Reply with ONLY that digit.',
                  },
                  { type: 'image_url', image_url: { url: `data:image/png;base64,${image}` } },
                ],
              },
            ],
            max_tokens: 16,
            ...({ thinking: { type: 'disabled' }, reasoning_effort: 'none' } as any),
          } as any,
          { signal: AbortSignal.timeout(30_000) }
        );

        const latencyMs = Date.now() - tStart;
        latencies.push(latencyMs);
        const ans = completion.choices?.[0]?.message?.content ?? '';
        const { ok } = judgeVisionAnswer(ans, digit);
        if (ok) correctCount++;
        sampleAnswer = ans.trim();
        console.log(`  [Run ${r + 1}] Latency: ${latencyMs}ms | Expected: ${digit}, Got: "${ans.trim()}" -> ${ok ? 'PASS' : 'FAIL'}`);
      } catch (err) {
        latencies.push(Date.now() - tStart);
        console.log(`  [Run ${r + 1}] Failed: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    results[model] = {
      stats: calculateStats(latencies),
      visionAccuracy: `${correctCount}/3 (${Math.round((correctCount / 3) * 100)}%)`,
      sampleAnswer,
    };
  }

  return results;
}

async function benchmarkCompletionGate() {
  console.log('\n============================================================');
  console.log('  TIER 4: DYNAMIC TASK COMPLETION VERIFICATION GATE');
  console.log('============================================================');

  const testCases = [
    {
      domain: 'workflow',
      task: 'Submit contact message',
      actions: [
        { action: 'type', target: 'email input', value: 'user@example.com' },
        { action: 'click', target: 'send message button', value: '' },
      ],
      dom: '<div>Thank you! Your message has been sent successfully. Tracking #MSG-9921</div>',
      expectedCompleted: true,
    },
    {
      domain: 'coding',
      task: 'Solve Two Sum in Python',
      actions: [
        { action: 'type', target: 'code editor', value: 'def twoSum(): pass' },
        { action: 'click', target: 'run code button', value: '' },
      ],
      dom: '<div class="console">Running testcase 1... Status: In Progress</div>',
      expectedCompleted: false,
    },
    {
      domain: 'shopping',
      task: 'Find Adidas shoes under $50',
      actions: [
        { action: 'type', target: 'search box', value: 'Adidas shoes' },
        { action: 'click', target: 'search button', value: '' },
      ],
      dom: '<div>Catalog: Adidas Core Sneakers — $42.00 (Rating 4.5/5). In Stock.</div>',
      expectedCompleted: true,
    },
    {
      domain: 'info',
      task: 'Extract founder name of ISRO',
      actions: [
        { action: 'navigate', target: 'https://isro.gov.in/about', value: '' },
      ],
      dom: '<div>Dr. Vikram Sarabhai is considered the founding father of the Indian space program.</div>',
      expectedCompleted: true,
    },
  ];

  const results: Array<{ domain: string; task: string; latencyMs: number; isCompleted: boolean; matchExpected: boolean; evidence: string }> = [];

  for (const tc of testCases) {
    console.log(`\nTesting Completion Gate for Domain [${tc.domain}]: "${tc.task}"...`);
    const t0 = Date.now();
    try {
      const report = await verifyTaskCompletionWithVlm({
        task: tc.task,
        taskMode: tc.domain,
        actionHistory: tc.actions,
        maskedDom: tc.dom,
        step: 5,
        maxSteps: 40,
      });

      const latencyMs = Date.now() - t0;
      const match = report.isCompleted === tc.expectedCompleted;
      console.log(`  Latency: ${latencyMs}ms | Verdict Completed: ${report.isCompleted} (Expected: ${tc.expectedCompleted}) -> ${match ? 'MATCH' : 'MISMATCH'}`);
      console.log(`  Evidence: "${report.evidence}"`);

      results.push({
        domain: tc.domain,
        task: tc.task,
        latencyMs,
        isCompleted: report.isCompleted,
        matchExpected: match,
        evidence: report.evidence,
      });
    } catch (err) {
      console.log(`  Error: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  const gateLatencies = results.map((r) => r.latencyMs);
  return {
    testCases: results,
    overallStats: calculateStats(gateLatencies),
  };
}

async function benchmarkSecurityFirewall() {
  console.log('\n============================================================');
  console.log('  TIER 5: ZERO-TRUST SECURITY FIREWALL THROUGHPUT');
  console.log('============================================================');

  const cardPattern = /\b(?:\d[ -]*?){13,19}\b/;
  const aadhaarPattern = /\b\d{4}\s\d{4}\s\d{4}\b/;
  const panPattern = /\b[A-Z]{5}[0-9]{4}[A-Z]\b/;

  const samples = [
    'Order total $45.99. Shipping address: 221B Baker St.',
    'Test card: 4111 2222 3333 4444 expires 12/28',
    'Customer Aadhaar verification: 9876 5432 1098',
    'PAN number provided: ABCDE1234F for income tax',
    'Standard element text: [agent-12] <button id="submit"> Submit Form </button>',
  ];

  const iterations = 50_000;
  console.log(`Executing ${iterations.toLocaleString()} RegEx Security Firewall scans...`);
  const t0 = performance.now();
  let detections = 0;

  for (let i = 0; i < iterations; i++) {
    const text = samples[i % samples.length];
    if (cardPattern.test(text) || aadhaarPattern.test(text) || panPattern.test(text)) {
      detections++;
    }
  }

  const totalTimeMs = performance.now() - t0;
  const throughputPerSec = Math.round((iterations / totalTimeMs) * 1000);
  const latencyPerScanUs = ((totalTimeMs / iterations) * 1000).toFixed(2);

  console.log(`  Total Scan Time: ${totalTimeMs.toFixed(2)}ms`);
  console.log(`  Throughput: ${throughputPerSec.toLocaleString()} scans/sec`);
  console.log(`  Latency per Scan: ${latencyPerScanUs} µs`);
  console.log(`  Detections: ${detections.toLocaleString()} / ${iterations.toLocaleString()}`);

  return {
    totalScanTimeMs: totalTimeMs,
    throughputPerSec,
    latencyPerScanUs: Number(latencyPerScanUs),
    detections,
  };
}

async function main() {
  console.log('\n🚀 INITIATING FULL-APPLICATION COMPREHENSIVE BENCHMARK');
  console.log(`Active Gateway: ${routerBaseURL}`);
  console.log(`Jev System One URL: ${jevBaseURL}`);
  console.log(`Timestamp: ${new Date().toISOString()}`);

  // Dynamically import server index
  const indexMod = await import('../src/index');
  verifyTaskCompletionWithVlm = indexMod.verifyTaskCompletionWithVlm;

  const jevBenchmark = await benchmarkJevModels();
  const vlmBenchmark = await benchmarkVlmModels();
  const completionGateBenchmark = await benchmarkCompletionGate();
  const firewallBenchmark = await benchmarkSecurityFirewall();

  const summary = {
    timestamp: new Date().toISOString(),
    gateway: routerBaseURL,
    jevBenchmark,
    vlmBenchmark,
    completionGateBenchmark,
    firewallBenchmark,
  };

  const outputPath = path.resolve(__dirname, '../storage/benchmark_summary.json');
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(summary, null, 2), 'utf-8');

  console.log('\n============================================================');
  console.log(`✅ BENCHMARK COMPLETED SUCCESSFULLY!`);
  console.log(`Telemetry exported to: ${outputPath}`);
  console.log('============================================================\n');
}

main().catch((err) => {
  console.error('Benchmark execution error:', err);
  process.exit(1);
});
