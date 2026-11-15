# VeilSight

Privacy-preserving on-device vision agent (SIH, Smart Automation). Browser extension reads the
screen locally, redacts PII on-device, sends only anonymized context to an open-weights VLM server.

- Design: `docs/superpowers/specs/2026-11-15-veilsight-design.md`
- Plan: `docs/superpowers/plans/2026-11-15-veilsight-prototype.md`

## Layout
- `shared/step.schema.json` — the only wire contract. TS types are generated from it; Pydantic models mirror it (parity test).
- `extension/` — MV3 extension (Chrome + Firefox). `src/{content,panel,dashboard,ui,worker,pii,vision,redact,policy,agent,metrics,shared,platform}`.
  UI is plain HTML/CSS/JS (`// @ts-check`, checkJs): side panel `src/panel/{panel.html,panel.css,app.js}`, system monitor `src/dashboard/` fed live by `src/shared/telemetry.ts` (BroadcastChannel). React is a test-only dev dependency.
- `server/` — FastAPI, stateless. Planner via `VEILSIGHT_VLM_PROVIDER`: `openai` (vLLM Qwen3-VL-8B / Ollama) or `clef` (Cloudflare Workers AI Clef, `app/clef.py`).
- `eval/` — synthetic pages, scoring, report. `demo-sites/` — static demo pages with `data-pii` ground truth.
- `scripts/fetch-models.mjs` — downloads pinned models into `extension/public/models/` with SHA-256 checks.

## Commands
- One-stop launcher (Windows PowerShell): `.\s.ps1 -Help` (launch, -TestAll, -Benchmark, -EvidenceAll, -Build, -DevStack, -VisionCheck, -Hygiene, -AuditModels).
- Extension (`cd extension`): `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, `npm run gen:types`, `npm run test:e2e`.
- Server (`cd server`): `uv run pytest`, `uv run ruff check`, `uv run mypy --strict app`.
- Eval (`cd eval`): `uv run python generate.py`, `uv run python score.py`, `uv run python report.py`.

## Rules (do not break)
- No raw PII in any network request. Fail closed: model or leak-gate failure means do not send.
- No remote code. ORT wasm and models ship inside the extension. CSP: `script-src 'self' 'wasm-unsafe-eval'; object-src 'self'`.
- Tokens are exactly `⟦TYPE_n⟧` and `⟦VAULT.KEY⟧` (U+27E6/U+27E7).
- Only `url_origin` leaves the device, never path or query.
- Max 25 steps per task. Screenshot ≤ 1280 px wide, JPEG quality 0.8. Server body limit 6 MiB. Never log images.
- Inference runs in a Worker owned by the side panel page.
- The extension must never read `data-pii` (eval ground truth only).
- Strict TS, zero TS/lint errors; `ruff` + `mypy --strict` clean. Pin exact versions, commit lockfiles.
- Commit on feature branches only, never on `main`.
