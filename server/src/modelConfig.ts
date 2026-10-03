/**
 * Model selection for the router (Priority 2) path.
 *
 * The active model is configuration, not code. Set MODEL_NAME in server/.env to
 * any id the router advertises (`GET $ROUTER_URL/models`), and optionally
 * MODEL_FALLBACKS to a comma-separated chain tried in order when a candidate
 * errors or is retired.
 *
 * A model id is meaningless on its own: aliases on this gateway resolve to
 * different upstream models, and a text-only upstream silently degrades a VLM
 * agent into a DOM-only one. Use `npm run vision-check` to confirm a candidate
 * can actually read an image before relying on it.
 */

type EnvLike = Record<string, string | undefined>;

/** Verified to read images on the current gateway, with thinking disabled for lowest latency. */
export const DEFAULT_MODEL = 'ag/gemini-3.8-flash';

export function splitList(raw: string | undefined): string[] {
  return (raw ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
}

export function dedupe(values: string[]): string[] {
  return values.filter((value, index) => values.indexOf(value) === index);
}

/**
 * Known model aliases for router / upstream compatibility.
 * On this gateway, parenthesized suffixes specify Google thinking levels.
 * Gemini 3.8 supports LOW/MEDIUM/HIGH (or none), so "(minimal)" maps to the
 * gateway's working minimal tier (ag/gemini-3.8-flash-low).
 */
export const MODEL_ALIASES: Record<string, string> = {
  'ag/gemini-3.8-flash(minimal)': 'ag/gemini-3.8-flash-low',
  'ag/gemini-3.8-flash-minimal': 'ag/gemini-3.8-flash-low',
  'gemini-3.8-flash(minimal)': 'ag/gemini-3.8-flash-low',
};

export function normalizeModelId(model: string): string {
  const trimmed = model.trim();
  return MODEL_ALIASES[trimmed] || trimmed;
}

/** The model id to report in telemetry and in session metadata. */
export function describeModel(env: EnvLike): string {
  return (env.MODEL_NAME ?? '').trim() || DEFAULT_MODEL;
}

/** Primary first, then each fallback in order, expanded with alias fallbacks and de-duplicated. */
export function resolveModelCandidates(env: EnvLike): string[] {
  const rawList = [describeModel(env), ...splitList(env.MODEL_FALLBACKS)];
  const candidates: string[] = [];
  for (const m of rawList) {
    candidates.push(m);
    const normalized = normalizeModelId(m);
    if (normalized !== m) {
      candidates.push(normalized);
    }
  }
  return dedupe(candidates);
}
