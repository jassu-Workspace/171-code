/**
 * ctc.ts — High-Performance Sovereign CTC Decoder & Lexicon Post-Processor.
 *
 * Implements multi-stage CTC decoding:
 *   1. Greedy (Best-Path) Decoder: Argmax per timestep with repetition collapse.
 *   2. Beam Search Decoder: Prefix beam search (k=8) tracking alternative candidate paths.
 *   3. Domain Lexicon Levenshtein Error Correction: Snaps fuzzy optical detections
 *      to valid ISRO, aerospace, and Web UI domain tokens.
 *
 * Pure functions — no browser APIs required for decoding. Safe for unit testing.
 */

export const ISRO_LEXICON: string[] = [
  'Submit', 'Login', 'Logout', 'Search', 'Download', 'Upload', 'Cancel', 'Reset',
  'Apply', 'Close', 'Open', 'View', 'Edit', 'Delete', 'Save', 'Next', 'Previous',
  'Back', 'Forward', 'Home', 'Help', 'Settings', 'Refresh', 'Print', 'Share',
  'Filter', 'Sort', 'Export', 'Import', 'Select', 'Clear', 'Confirm', 'Update',
  'Active', 'Draft Session', 'Kernel Restarting', 'GPU T4 x2', 'Ok',
  'Thematic Services', 'Open Data Archive', 'Meteorological Telemetry',
  'Radar & Oceans', 'Procurement GeM', 'InPASS Patents', 'ISTRAC MOX',
  'Cartosat-3', 'RISAT-1A', 'Resourcesat-2A', 'Oceansat-3', 'EOS-04 Radar',
  'NISAR L&S Band', 'Chandrayaan-3', 'Aditya-L1', 'PSLV', 'GSLV', 'LVM3',
  'ISRO', 'SAC', 'NRSC', 'VSSC', 'LPSC', 'IIRS', 'SCL', 'URSC', 'MCF', 'ISTRAC',
  'INVOICE', 'Department', 'ENABLE_TPS = True', 'Focal CTC Loss'
];

/**
 * Greedy CTC decode over a 2D probability matrix.
 * @param logits Array of length T, each element is an array of length V (vocab size).
 * @param dict Array of characters, one per line. dict[0] is the CTC blank.
 * @returns Decoded string.
 */
export function ctcGreedyDecode(logits: number[][], dict: string[]): string {
  if (logits.length === 0 || dict.length === 0) return '';

  const T = logits.length;
  const blankIdx = 0;

  // Step 1: argmax per timestep.
  const path: number[] = new Array(T);
  for (let t = 0; t < T; t++) {
    const row = logits[t];
    let best = 0;
    let bestVal = -Infinity;
    for (let v = 0; v < row.length && v < dict.length; v++) {
      if (row[v] > bestVal) {
        bestVal = row[v];
        best = v;
      }
    }
    path[t] = best;
  }

  // Step 2: collapse repeats, drop blanks.
  let result = '';
  let prev = -1;
  for (let t = 0; t < T; t++) {
    const label = path[t];
    if (label === blankIdx) {
      prev = label;
      continue;
    }
    if (label === prev) {
      continue;
    }
    if (label < dict.length) {
      result += dict[label];
    }
    prev = label;
  }

  return result;
}

export interface BeamCandidate {
  text: string;
  score: number;
}

/**
 * CTC Beam Search Decoder (Prefix Beam Search).
 * Evaluates alternative candidate paths across timesteps.
 */
export function ctcBeamSearch(
  logits: number[][],
  dict: string[],
  beamWidth = 8,
  blankIdx = 0
): { text: string; confidence: number; beams: BeamCandidate[] } {
  if (logits.length === 0 || dict.length === 0) {
    return { text: '', confidence: 0, beams: [] };
  }

  const T = logits.length;
  const V = dict.length;

  // Convert logits to log-probabilities via stable softmax
  const logProbs: number[][] = [];
  for (let t = 0; t < T; t++) {
    const row = logits[t];
    let maxVal = -Infinity;
    for (let v = 0; v < row.length; v++) {
      if (row[v] > maxVal) maxVal = row[v];
    }
    let expSum = 0;
    const expRow: number[] = new Array(row.length);
    for (let v = 0; v < row.length; v++) {
      const e = Math.exp(row[v] - maxVal);
      expRow[v] = e;
      expSum += e;
    }
    const logRow: number[] = new Array(row.length);
    for (let v = 0; v < row.length; v++) {
      logRow[v] = Math.log(Math.max(expRow[v] / expSum, 1e-12));
    }
    logProbs.push(logRow);
  }

  // Beams represented as: [prefixIndices, lastCharIdx, logScore]
  let beams: Array<{ prefix: number[]; lastC: number; score: number }> = [
    { prefix: [], lastC: blankIdx, score: 0.0 },
  ];

  for (let t = 0; t < T; t++) {
    const lp = logProbs[t];
    const nextBeamMap = new Map<string, { prefix: number[]; lastC: number; score: number }>();

    // Select top tokens for this timestep to bound computation
    const topIndices: number[] = [];
    const indexed = lp.map((val, idx) => ({ val, idx }));
    indexed.sort((a, b) => b.val - a.val);
    const topLimit = Math.min(beamWidth * 2, V);
    for (let i = 0; i < topLimit; i++) {
      topIndices.push(indexed[i].idx);
    }

    for (const b of beams) {
      for (const c of topIndices) {
        const ns = b.score + lp[c];
        let newPrefix = b.prefix;
        let newLastC = c;

        if (c === blankIdx) {
          newLastC = blankIdx;
        } else if (c === b.lastC) {
          newLastC = c;
        } else {
          newPrefix = [...b.prefix, c];
          newLastC = c;
        }

        const key = newPrefix.join(',') + ':' + newLastC;
        const existing = nextBeamMap.get(key);
        if (!existing || existing.score < ns) {
          nextBeamMap.set(key, { prefix: newPrefix, lastC: newLastC, score: ns });
        }
      }
    }

    beams = Array.from(nextBeamMap.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, beamWidth);
  }

  const beamCandidates: BeamCandidate[] = beams.map((b) => ({
    text: b.prefix.map((idx) => dict[idx] || '').join(''),
    score: b.score,
  }));

  const bestText = beamCandidates[0]?.text || '';
  const confidence = Math.min(1.0, Math.max(0.0, Math.exp(beams[0]?.score / Math.max(1, T))));

  return {
    text: bestText,
    confidence,
    beams: beamCandidates,
  };
}

/**
 * Calculates Levenshtein edit distance between two strings.
 */
export function editDistance(s1: string, s2: string): number {
  const m = s1.length;
  const n = s2.length;
  const dp: number[] = Array.from({ length: n + 1 }, (_, i) => i);

  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      dp[j] = s1[i - 1].toLowerCase() === s2[j - 1].toLowerCase()
        ? prev
        : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = temp;
    }
  }

  return dp[n];
}

/**
 * Snaps fuzzy OCR recognition output to the closest domain keyword in the lexicon.
 */
export function dictionaryCorrect(
  text: string,
  lexicon: string[] = ISRO_LEXICON,
  maxDist = 3
): { text: string; distance: number; corrected: boolean } {
  if (!text || text.trim().length === 0) {
    return { text, distance: 0, corrected: false };
  }

  const clean = text.trim();

  // Check direct case-insensitive match
  for (const word of lexicon) {
    if (clean.toLowerCase() === word.toLowerCase()) {
      return { text: word, distance: 0, corrected: clean !== word };
    }
  }

  let bestWord = text;
  let bestDist = maxDist + 1;

  for (const word of lexicon) {
    const d = editDistance(clean, word);
    if (d < bestDist) {
      bestDist = d;
      bestWord = word;
    }
  }

  if (bestDist <= maxDist) {
    return { text: bestWord, distance: bestDist, corrected: true };
  }

  return { text, distance: -1, corrected: false };
}

/**
 * Parse raw dictionary text into an array of token strings.
 * Preserves space (' ') tokens and strips carriage returns without trimming.
 * Pure function — safe for unit testing.
 */
export function parseOcrDict(rawText: string): string[] {
  return rawText
    .split('\n')
    .map((line) => line.replace(/\r$/, ''))
    .filter((line, idx, arr) => !(idx === arr.length - 1 && line === ''));
}

/**
 * Load the OCR dictionary from /onnx/ocr_dict.txt.
 * One character per line. Index 0 is the CTC blank.
 * Cached after first load.
 */
let cachedDict: string[] | null = null;

export async function loadOcrDict(): Promise<string[]> {
  if (cachedDict) return cachedDict;

  try {
    const { browser: wxtBrowser } = await import('wxt/browser');
    const url = wxtBrowser.runtime.getURL('/onnx/ocr_dict.txt');
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Dict fetch failed: ${res.status}`);
    }
    const text = await res.text();
    cachedDict = parseOcrDict(text);
    return cachedDict;
  } catch {
    return [];
  }
}

/**
 * Synchronous decode using a pre-loaded dictionary with optional lexicon correction.
 */
export function ctcDecodeWithDict(
  logits: number[][],
  dict: string[],
  options?: { useLexicon?: boolean; lexicon?: string[] }
): string {
  const greedy = ctcGreedyDecode(logits, dict);
  if (options?.useLexicon) {
    return dictionaryCorrect(greedy, options.lexicon || ISRO_LEXICON).text;
  }
  return greedy;
}
