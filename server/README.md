# VeilSight server

Stateless planner. Receives a redacted, tokenized screen (`POST /v1/step`, schema in
`../shared/step.schema.json`) and returns one UI action. It never sees raw PII and never logs bodies or images.

Two planner backends, chosen by `VEILSIGHT_VLM_PROVIDER`:

- `openai` (default): any OpenAI-compatible server — vLLM (Qwen3-VL-8B) or Ollama (`qwen3-vl:4b`).
- `clef`: Cloudflare Workers AI **Clef** decision model (free tier: 10,000 Neurons/day). Design:
  `../docs/superpowers/specs/2026-11-15-clef-planner-design.md`.

## Run with Cloudflare Clef (free, no GPU)

1. Cloudflare dashboard → **Workers AI** → **Use REST API** → **Create a Workers AI API Token**; copy the
   token and the **Account ID**.
2. Put them in `server/.env` (git-ignored; copy `.env.example` if it is missing): `VEILSIGHT_CF_ACCOUNT_ID`,
   `VEILSIGHT_CF_API_TOKEN`, and your extension ID in `VEILSIGHT_ALLOWED_ORIGINS`. `VEILSIGHT_API_KEY` is the
   key you also paste into the extension's Settings tab. Real environment variables override the file.
3. From `server/`:

```bash
uv run uvicorn --factory app.main:create_default_app --port 8080
```

Each step is one Clef call (`clef-flash`); if it is unsure (confidence < 0.5) it asks `clef` once; if still
< 0.3 the agent asks you. Free text (search query, reply) is written by `@cf/google/gemma-4-26b-a4b-it`,
only on steps that need it. Clef cannot output URLs, so "navigate to URL" is not used in this mode
(clicking links still works).

## Run locally with Ollama (laptop, no GPU)

```bash
ollama pull qwen3-vl:4b
export VEILSIGHT_VLM_BASE_URL=http://localhost:11434/v1 VEILSIGHT_VLM_MODEL=qwen3-vl:4b
export VEILSIGHT_API_KEY=$(python -c "import secrets;print(secrets.token_urlsafe(32))")
export VEILSIGHT_ALLOWED_ORIGINS='["chrome-extension://<your-extension-id>"]'
uv run uvicorn --factory app.main:create_default_app --port 8080
```

## Run on a GPU host

```bash
cd ../deploy && VEILSIGHT_API_KEY=... VEILSIGHT_ALLOWED_ORIGINS='["chrome-extension://..."]' docker compose up -d
```

TLS is mandatory outside localhost: terminate it in front of port 8080.

## Config (`VEILSIGHT_*`)

| Var | Default | Meaning |
|---|---|---|
| `VLM_PROVIDER` | `openai` | `openai` or `clef` |
| `API_KEY` | required | bearer token the extension sends |
| `MAX_BODY_BYTES` | `6291456` | larger bodies get 413 before parsing |
| `ALLOWED_ORIGINS` | `[]` | JSON list of extension origins for CORS |
| `VLM_BASE_URL` | required for `openai` | OpenAI-compatible base URL (vLLM, Ollama) |
| `VLM_MODEL` | `Qwen/Qwen3-VL-8B-Instruct-FP8` | model name (`openai`) |
| `VLM_API_KEY` | `EMPTY` | upstream key if any (`openai`) |
| `VLM_TIMEOUT_S` | `20` | per call (`openai`) |
| `CF_ACCOUNT_ID` | required for `clef` | Cloudflare account id (letters/digits) |
| `CF_API_TOKEN` | required for `clef` | Workers AI API token |
| `CLEF_MODEL` | `clef-flash` | first model per step (`clef-flash` or `clef`) |
| `CLEF_ESCALATE_MODEL` | `clef` | asked once when unsure; unset to disable |
| `CLEF_ESCALATE_BELOW` | `0.5` | escalate when confidence is below this |
| `CLEF_ASK_BELOW` | `0.3` | answer "ask user" when still below this |
| `TEXT_MODEL` | `@cf/google/gemma-4-26b-a4b-it` | writes free text when Clef picks `free_text` |
| `CF_TIMEOUT_S` | `15` | per Cloudflare call |

## Checks

```bash
uv run pytest && uv run ruff check . && uv run mypy --strict app
uv run python -m app.smoke ../shared/fixtures/valid/step_request_full.json   # needs a live planner
```
