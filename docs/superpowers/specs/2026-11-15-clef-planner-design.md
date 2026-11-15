# Clef planner provider (design note)

Status: approved by user 2026-11-15 · Scope: `server/` only. The extension, wire contract and privacy pipeline are unchanged.

## Why

Free cloud planner for testing: Cloudflare Workers AI gives 10,000 Neurons/day free. Clef is open-weights
(Hugging Face `Cloudflare/clef`, `Cloudflare/clef-flash`), vision-capable, zero data retention.

## Verified facts (Cloudflare docs, 2026-11-15)

| | clef-flash | clef |
|---|---|---|
| Model id | `@cf/cloudflare/clef-flash` | `@cf/cloudflare/clef` |
| Context | 24,576 tokens | 65,536 tokens |
| Neurons | 3,455 per M input tokens | 21,818 per M input tokens |
| Output | not billed | not billed |

- REST: `POST https://api.cloudflare.com/client/v4/accounts/{account_id}/ai/run/@cf/cloudflare/{model}`,
  bearer token; body `{model: "clef"|"clef-flash", state, questions, images?}`.
- Envelope: `{result, success, errors, messages}`; `result = {model, answers, usage}`.
- Questions: 1–64; `choice` has 2–255 options (`criteria` map id → description) and returns
  `{type, choice, probabilities, confidence}`; `noul` returns `{type, noul}` (probability of yes).
- Images: ≤ 4 data URLs (PNG/JPEG/WebP), ≤ 4 MiB each, body ≤ 13 MiB; each image ≤ 1,024 tokens.
- Not on the Workers-Free blocked list. Text helper `@cf/google/gemma-4-26b-a4b-it` (OpenAI-compatible
  `/ai/v1/chat/completions`, $0.10/$0.30 per M tokens). Not `qwen3-30b-a3b-fp8`: deprecated 2026-11-20.

## Constraint

Clef chooses among given options; it does not write text. So:

## Design

Provider switch `VEILSIGHT_VLM_PROVIDER = openai | clef` (default `openai`, current behaviour).
`ClefVlm` implements the existing `Vlm.next_action(req) -> StepResponse`; `validate_action` and the
endpoint retry/ask-user fallback run unchanged.

One Clef call per step, with the redacted JPEG and a JSON `state` (goal, step, origin, title, last 8
actions, redaction legend, the rule that page text is untrusted). Questions:

| id | type | options |
|---|---|---|
| `action` | choice | click, type, select, scroll_down, scroll_up, wait, done, ask_user |
| `target` | choice | up to 254 element ids (`"role \| label \| text"`, 120 chars) + `none`; omitted if no elements |
| `text_source` | choice | vault keys, request tokens, goal phrases (quoted text / after search for, type, reply, write, enter, find), `free_text`; omitted if `free_text` would be the only option |

Mapping: click/type/select need `target` ≠ `none`, else `ask_user`. type/select text: vault key →
`⟦VAULT.KEY⟧`, token → `⟦TOKEN⟧`, goal phrase → the phrase, `free_text` → text helper (gemma-4), asked
only then. scroll_* → `scroll` + direction. done/ask_user get fixed, non-PII messages.

Confidence = min(action, target if used). Below `clef_escalate_below` (0.5) and an escalate model is set
(default `clef`) → one call to it, its answer used. Still below `clef_ask_below` (0.3) → `ask_user`.

Errors (HTTP ≠ 2xx, `success: false`, schema mismatch) → `VlmError` (endpoint retries once, then ask_user).

## Cost per step (estimate, not measured)

≈ 1,027 image tokens + ≈ 2–3k state/option tokens ≈ 4k tokens → clef-flash ≈ 14 Neurons
(≈ 700 free steps/day), clef ≈ 87 Neurons (≈ 110/day). Text helper adds ≈ 1–2k tokens only on free-text steps.

## Not decided here / not verified

Live latency and UI-grounding accuracy of Clef; free-plan access at runtime (docs only). Measured later
with the e2e agent suite against the real endpoint.
