import https from 'node:https';
import http from 'node:http';

export interface JevIndexedElement {
  index: number;
  id: string; // e.g., "agent-1" or "1"
  tag: string;
  label: string;
}

export interface JevResult {
  success: boolean;
  operation?: 'click' | 'type' | 'select' | 'scroll' | 'wait' | 'done';
  targetId?: string;
  targetIndex?: number;
  targetLabel?: string;
  confidence?: number;
  latencyMs: number;
  modelUsed: string;
  error?: string;
  fallbackReason?: string;
  rawAnswers?: Record<string, unknown>;
}

export interface JevProbeVerdict {
  ok: boolean;
  model: string;
  fallbackModel?: string;
  fallbackOk?: boolean;
  latencyMs: number;
  detail: string;
}

/**
 * Extracts interactive elements from masked DOM or prompt context into indexed options.
 */
export function extractJevElements(maskedDom: string, maxElements = 40): JevIndexedElement[] {
  const elements: JevIndexedElement[] = [];
  const seenIds = new Set<string>();

  // Pattern 1: [agent-1] <tag meta> label / [1] tag label
  const bracketRegex = /\[(?:agent-)?(\d+)\]\s*(?:<([a-zA-Z0-9_-]+)[^>]*>)?\s*([^\r\n\[]+)/g;
  let match: RegExpExecArray | null;

  while ((match = bracketRegex.exec(maskedDom)) !== null) {
    if (elements.length >= maxElements) break;
    const num = parseInt(match[1], 10);
    const id = `agent-${num}`;
    if (seenIds.has(id)) continue;
    seenIds.add(id);

    const tag = (match[2] || 'element').toLowerCase();
    const rawLabel = (match[3] || '').trim().replace(/\s+/g, ' ').slice(0, 60);

    elements.push({
      index: num,
      id,
      tag,
      label: rawLabel || `${tag} ${num}`,
    });
  }

  // Pattern 2: data-agent-id="agent-X" in HTML elements
  if (elements.length === 0) {
    const htmlRegex = /<([a-zA-Z0-9_-]+)[^>]*\bdata-agent-id=['"](?:agent-)?(\d+)['"][^>]*>([^<]*)/g;
    while ((match = htmlRegex.exec(maskedDom)) !== null) {
      if (elements.length >= maxElements) break;
      const num = parseInt(match[2], 10);
      const id = `agent-${num}`;
      if (seenIds.has(id)) continue;
      seenIds.add(id);

      const tag = match[1].toLowerCase();
      const rawText = (match[3] || '').trim().replace(/\s+/g, ' ').slice(0, 60);

      elements.push({
        index: num,
        id,
        tag,
        label: rawText || `${tag} ${num}`,
      });
    }
  }

  // Sort by index ascending
  elements.sort((a, b) => a.index - b.index);

  // Normalize indices to sequential 1..N if needed
  return elements.slice(0, maxElements);
}

/**
 * Raw HTTP dispatcher for TypeSafe SystemOne endpoint.
 */
export function postSystemOne(
  url: string,
  apiKey: string,
  payload: Record<string, unknown>,
  timeoutMs: number,
): Promise<{ status: number; body: string; latencyMs: number }> {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(payload);
    const parsed = new URL(url);
    const isHttps = parsed.protocol === 'https:';
    const client = isHttps ? https : http;

    const options = {
      hostname: parsed.hostname,
      port: parsed.port || (isHttps ? 443 : 80),
      path: parsed.pathname + parsed.search,
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
      },
      timeout: timeoutMs,
    };

    const t0 = Date.now();
    const req = client.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        resolve({
          status: res.statusCode || 500,
          body: data,
          latencyMs: Date.now() - t0,
        });
      });
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error(`Jev request timed out after ${timeoutMs}ms`));
    });

    req.on('error', (err) => {
      reject(err);
    });

    req.write(postData);
    req.end();
  });
}

/**
 * Predicts next browser action via the Jev model with automatic model fallback.
 */
export async function predictJevAction(params: {
  task: string;
  maskedDom: string;
  actionHistory?: Array<Record<string, unknown>>;
  env?: Record<string, string | undefined>;
}): Promise<JevResult> {
  const env = params.env || process.env;
  const isEnabled = (env.JEV_ENABLED || 'true').toLowerCase() === 'true';
  const url = env.JEV_URL || 'https://our-llm.onrender.com/v1/systemone';
  const apiKey = env.ROUTER_API_KEY || '';
  const primaryModel = env.JEV_MODEL || 'oc/jev-1.13-free';
  const fallbackModel = env.JEV_FALLBACK_MODEL || 'openrouter/typesafe/jev-1.13';
  const minConfidence = Number(env.JEV_MIN_CONFIDENCE) || 0.70;
  const timeoutMs = Number(env.JEV_TIMEOUT_MS) || 3500;

  if (!isEnabled) {
    return {
      success: false,
      latencyMs: 0,
      modelUsed: 'none',
      fallbackReason: 'Jev pilot disabled via JEV_ENABLED=false',
    };
  }

  if (!apiKey) {
    return {
      success: false,
      latencyMs: 0,
      modelUsed: 'none',
      fallbackReason: 'Missing ROUTER_API_KEY for Jev endpoint',
    };
  }

  // 1. Extract interactive elements table
  const elements = extractJevElements(params.maskedDom, 35);
  if (elements.length === 0) {
    return {
      success: false,
      latencyMs: 0,
      modelUsed: 'none',
      fallbackReason: 'No indexed interactive elements detected in DOM',
    };
  }

  // 2. Build indexed action space
  const elementIndexList = elements.map((e) => String(e.index));
  const criteriaMap: Record<string, string> = {};
  for (const el of elements) {
    criteriaMap[String(el.index)] = `${el.tag}: ${el.label}`;
  }

  const elementSummaryText = elements
    .map((el) => `[${el.index}] <${el.tag}> ${el.label}`)
    .join('\n');

  const historySnippet = (params.actionHistory || [])
    .slice(-3)
    .map((h, i) => `Step ${i + 1}: ${h.action} on ${h.id || h.selector || 'page'}`)
    .join(' -> ');

  const stateText = [
    `TASK GOAL: ${params.task.slice(0, 300)}`,
    historySnippet ? `RECENT ACTIONS: ${historySnippet}` : '',
    `VISIBLE INTERACTIVE ELEMENTS:\n${elementSummaryText}`,
  ]
    .filter(Boolean)
    .join('\n\n');

  // 3. Construct SystemOne choice schema
  const buildPayload = (modelName: string) => ({
    model: modelName,
    state: stateText,
    questions: {
      operation: {
        type: 'choice',
        instructions: 'Determine the single next tactical operation required to progress toward the user task.',
        criteria: {
          CLICK: 'Click an interactive button, link, tab, or checkbox',
          TYPE_TEXT: 'Select an input field or text area to enter content',
          SELECT: 'Choose an option from a dropdown or select menu',
          SCROLL_DOWN: 'Scroll down to bring more content or submit buttons into view',
          WAIT: 'Wait for page content to load or update',
          DONE: 'The task goal has been fully completed on the page',
        },
        options: ['CLICK', 'TYPE_TEXT', 'SELECT', 'SCROLL_DOWN', 'WAIT', 'DONE'],
      },
      target: {
        type: 'choice',
        instructions: 'Select the integer index corresponding to the exact visible element to act upon.',
        criteria: criteriaMap,
        options: elementIndexList,
      },
    },
  });

  // 4. Execute request with candidate fallback
  let responseData: any = null;
  let modelUsed = primaryModel;
  let latencyMs = 0;

  const candidateModels = [primaryModel, fallbackModel].filter(Boolean);

  for (let i = 0; i < candidateModels.length; i++) {
    const cand = candidateModels[i];
    try {
      const res = await postSystemOne(url, apiKey, buildPayload(cand), timeoutMs);
      latencyMs = res.latencyMs;
      if (res.status === 200) {
        responseData = JSON.parse(res.body);
        modelUsed = cand;
        break;
      } else {
        console.warn(`[Jev Pilot] Candidate ${cand} returned HTTP ${res.status}: ${res.body.slice(0, 120)}`);
      }
    } catch (err: unknown) {
      console.warn(`[Jev Pilot] Candidate ${cand} request failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  if (!responseData || !responseData.answers) {
    return {
      success: false,
      latencyMs,
      modelUsed,
      fallbackReason: 'All Jev model candidates failed or returned invalid response',
    };
  }

  // 5. Parse answers and calibrate probabilities
  const answers = responseData.answers;
  const opAnswer = answers.operation;
  const targetAnswer = answers.target;

  if (!opAnswer || typeof opAnswer.choice !== 'string') {
    return {
      success: false,
      latencyMs,
      modelUsed,
      fallbackReason: 'Missing or malformed operation in Jev answer',
    };
  }

  const rawOp = opAnswer.choice.toUpperCase();
  const opConfidence = typeof opAnswer.confidence === 'number' ? opAnswer.confidence : 1.0;
  const targetConfidence = typeof targetAnswer?.confidence === 'number' ? targetAnswer.confidence : 1.0;
  const combinedConfidence = Math.min(opConfidence, targetConfidence);

  // Confidence Gate
  if (combinedConfidence < minConfidence) {
    return {
      success: false,
      latencyMs,
      modelUsed,
      fallbackReason: `Jev confidence ${combinedConfidence.toFixed(2)} is below threshold ${minConfidence.toFixed(2)}`,
      rawAnswers: answers,
    };
  }

  // Map operation to app action format
  let operation: 'click' | 'type' | 'select' | 'scroll' | 'wait' | 'done' = 'click';
  if (rawOp === 'CLICK') operation = 'click';
  else if (rawOp === 'TYPE_TEXT') operation = 'type';
  else if (rawOp === 'SELECT') operation = 'select';
  else if (rawOp === 'SCROLL_DOWN') operation = 'scroll';
  else if (rawOp === 'WAIT') operation = 'wait';
  else if (rawOp === 'DONE') operation = 'done';

  // Map target index to element and agent-id
  let targetIndex: number | undefined;
  let targetId: string | undefined;
  let targetLabel: string | undefined;

  if (operation === 'click' || operation === 'type' || operation === 'select') {
    const rawTargetChoice = targetAnswer?.choice;
    const chosenNum = parseInt(String(rawTargetChoice), 10);
    const matchedEl = elements.find((e) => e.index === chosenNum);

    if (matchedEl) {
      targetIndex = matchedEl.index;
      targetId = matchedEl.id;
      targetLabel = matchedEl.label;
    } else if (elements.length > 0) {
      // Fallback to first element if index mismatch
      targetIndex = elements[0].index;
      targetId = elements[0].id;
      targetLabel = elements[0].label;
    }
  }

  return {
    success: true,
    operation,
    targetId,
    targetIndex,
    targetLabel,
    confidence: combinedConfidence,
    latencyMs,
    modelUsed,
    rawAnswers: answers,
  };
}

/**
 * Startup self-test to verify Jev availability for /health and /api/system-telemetry.
 */
export async function checkJevAvailability(env = process.env): Promise<JevProbeVerdict> {
  const isEnabled = (env.JEV_ENABLED || 'true').toLowerCase() === 'true';
  const url = env.JEV_URL || 'https://our-llm.onrender.com/v1/systemone';
  const apiKey = env.ROUTER_API_KEY || '';
  const primaryModel = env.JEV_MODEL || 'oc/jev-1.13-free';
  const fallbackModel = env.JEV_FALLBACK_MODEL || 'openrouter/typesafe/jev-1.13';
  const timeoutMs = Number(env.JEV_TIMEOUT_MS) || 3500;

  if (!isEnabled) {
    return {
      ok: false,
      model: primaryModel,
      fallbackModel,
      fallbackOk: false,
      latencyMs: 0,
      detail: 'Disabled via JEV_ENABLED=false',
    };
  }

  if (!apiKey) {
    return {
      ok: false,
      model: primaryModel,
      fallbackModel,
      fallbackOk: false,
      latencyMs: 0,
      detail: 'Missing ROUTER_API_KEY',
    };
  }

  const buildProbePayload = (m: string) => ({
    model: m,
    state: 'Probe test: [1] button Start',
    questions: {
      operation: {
        type: 'choice',
        instructions: 'Pick operation',
        criteria: { CLICK: 'Click button', DONE: 'Done' },
        options: ['CLICK', 'DONE'],
      },
      target: {
        type: 'choice',
        instructions: 'Pick target',
        criteria: { '1': 'Start button' },
        options: ['1'],
      },
    },
  });

  try {
    const res = await postSystemOne(url, apiKey, buildProbePayload(primaryModel), timeoutMs);
    if (res.status === 200) {
      return {
        ok: true,
        model: primaryModel,
        fallbackModel,
        fallbackOk: true,
        latencyMs: res.latencyMs,
        detail: `Primary active (${res.latencyMs}ms), Fallback ready (${fallbackModel})`,
      };
    } else {
      // Primary failed; verify fallback
      try {
        const fbRes = await postSystemOne(url, apiKey, buildProbePayload(fallbackModel), timeoutMs);
        if (fbRes.status === 200) {
          return {
            ok: true,
            model: fallbackModel,
            fallbackModel,
            fallbackOk: true,
            latencyMs: fbRes.latencyMs,
            detail: `Primary degraded (${res.status}), Fallback active (${fbRes.latencyMs}ms)`,
          };
        }
      } catch {
        // fallback probe failed
      }

      return {
        ok: false,
        model: primaryModel,
        fallbackModel,
        fallbackOk: false,
        latencyMs: res.latencyMs,
        detail: `HTTP ${res.status}: ${res.body.slice(0, 80)}`,
      };
    }
  } catch (err: unknown) {
    return {
      ok: false,
      model: primaryModel,
      fallbackModel,
      fallbackOk: false,
      latencyMs: 0,
      detail: err instanceof Error ? err.message : String(err),
    };
  }
}
