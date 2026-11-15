# VeilSight server

Stateless planner. Receives a redacted, tokenized screen (`POST /v1/step`, schema in
`../shared/step.schema.json`) and returns one UI action. It never sees raw PII and never logs bodies or images.

## Run locally (laptop, no GPU)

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
| `VLM_BASE_URL` | required | OpenAI-compatible base URL (vLLM, Ollama) |
| `VLM_MODEL` | `Qwen/Qwen3-VL-8B-Instruct-FP8` | model name |
| `VLM_API_KEY` | `EMPTY` | upstream key if any |
| `VLM_TIMEOUT_S` | `20` | per call |
| `API_KEY` | required | bearer token the extension sends |
| `MAX_BODY_BYTES` | `6291456` | larger bodies get 413 before parsing |
| `ALLOWED_ORIGINS` | `[]` | JSON list of extension origins for CORS |

## Checks

```bash
uv run pytest && uv run ruff check . && uv run mypy --strict app
uv run python -m app.smoke ../shared/fixtures/valid/step_request_full.json   # needs a live VLM
```
