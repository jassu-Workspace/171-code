# VeilSight — Privacy-Preserving On-Device Vision Agent (Design)

Status: draft for approval · Date: 2026-11-15 · Context: SIH, theme Smart Automation, Round 2 prototype.

## 1. Intent

A browser agent that does any task the user types ("fill this KYC form with my details",
"reply to the latest invoice mail", "find the cheapest 1 TB SSD and add it to the cart").
The screen is read on the device. All PII is found and redacted on the device. Only the
anonymized view goes to an open-weights VLM on the server. The server plans the next UI
action. The client executes it and re-inserts real values locally.

Why: users will not share bank, health or identity screens with a cloud agent. Splitting
perception (local, private) from reasoning (server, powerful) removes that blocker.

## 2. Goals, non-goals, anti-goals

Goals
- General agent loop: works on any site, not a scripted flow.
- Runs in Chrome and Firefox (MV3) on a normal laptop.
- Local vision: faces, text in pixels (images, canvas, PDFs, cross-origin iframes).
- Local PII detection on all visible text: DOM text and OCR text.
- Visible, provable redaction: the user sees exactly what leaves the device.
- Server understands the redaction tokens and can still act on them.
- Built-in measurement of all five judging metrics.

Non-goals
- Training new foundation models. Fine-tuning is optional, stretch only.
- Mobile browsers, Safari.
- Multi-user accounts, cloud storage of sessions, queues.

Anti-goals (failure even if it "works")
- Any raw PII value in a network request. One leak = failure.
- The server can make the client type a user's secret into an arbitrary field.
- Agent completes payments or irreversible submits without user confirmation.
- Client so heavy it freezes the tab or needs > 1 GB RAM.

## 3. Constraints

- Judging weights: context accuracy 25, PII recall/precision 20, redaction precision 20,
  client resources 20, end-to-end latency 15.
- Open-weights server model only. Cloud-hosted copy allowed during SIH.
- Firefox WebGPU: Windows 141+, macOS Apple Silicon 145+, not Linux. WASM fallback required.
- MV3 service workers sleep and lack a stable DOM. Inference must live elsewhere.
- Open datasets only.

## 4. Approaches considered

| | Approach | Trade-off | Verdict |
|---|---|---|---|
| A | DOM extraction + small ONNX vision models (faces, OCR) + regex/NER PII + token redaction | Most code; ~45 MB models; best on all metrics | **Chosen** |
| B | One local VLM (Florence-2) for OCR + detection | Less code; 500 MB+, seconds per frame | Rejected: resource and latency scores |
| C | DOM only, vision only for faces | Smallest; misses text in pixels | Rejected: weak context accuracy, thin "vision" story |

## 5. Architecture

```
┌──────────────────────── Browser (client, private) ────────────────────────┐
│ Content script            Side panel (React UI)        Inference Worker   │
│ - DOM snapshot  ───────▶  - task input, vault  ──────▶  - YuNet faces     │
│ - action executor ◀────   - redaction preview  ◀──────  - PP-OCRv5 det/rec│
│                           - token map (memory)          - PII: regex+NER  │
│                           - leak gate                   (WebGPU | WASM)   │
└───────────────────────────────────┬───────────────────────────────────────┘
                                    │ HTTPS: redacted JPEG + tokenized elements
                                    ▼
┌──────────────────────── Server (FastAPI, stateless) ──────────────────────┐
│ /v1/step → prompt builder → vLLM (Qwen3-VL-8B, JSON-schema output)        │
│          → action validator → response                                    │
└───────────────────────────────────────────────────────────────────────────┘
```

Decision: inference runs in a Web Worker owned by the side panel page. Reason: the side panel
(Chrome `side_panel`, Firefox `sidebar_action`) is a normal extension page in both browsers.
It has WebGPU, stays alive while the agent works, and avoids Chrome-only offscreen documents.
Models are cached in Cache Storage after first load.

## 6. One agent step

1. **Snapshot (content script, ~20 ms).** Walk visible DOM. Emit elements with
   `{id, role, tag, label, text, bbox, inputType, autocomplete, sensitive}`. Emit text nodes
   with bboxes. Mark "opaque regions" the DOM cannot read: `img`, `canvas`, `video`,
   `svg` with text, cross-origin `iframe`, PDF viewer. The walker pierces open shadow roots.
   Text bboxes come from `Range.getClientRects()` so DOM-found PII is also boxed in the image.
2. **Capture (~30 ms).** `tabs.captureVisibleTab` → JPEG. Map CSS px to image px with
   `devicePixelRatio`.
3. **Vision (worker).**
   - YuNet face detection on the full frame (~230 KB model, ~10 ms WebGPU).
   - PP-OCRv5 mobile det + rec **only inside opaque regions** (crops). Skips text the DOM
     already gives us. This is the main latency saver.
4. **PII detection (worker).** Over DOM text, input values and OCR text:
   - DOM rules: `type=password`, `autocomplete` in {cc-*, email, tel, bday, street-address,
     name, one-time-code}, names like `aadhaar|pan|ssn|otp|cvv`.
   - Regex + checksums: email, Indian phone, Aadhaar (Verhoeff), PAN, card (Luhn), CVV/expiry
     near card, IFSC, UPI ID, IPv4, DOB, pincode-in-address.
   - NER: `bert-small-pii-detection` (ONNX, q8, Transformers.js) for names and addresses.
   - Merge by span overlap. Rule hits win over NER on type conflicts.
   - NER threshold is tuned for recall (missing PII is worse than an extra box).
   - A detected value equal to a vault value reuses the vault token (`⟦VAULT.EMAIL⟧`).
5. **Redact.**
   - Image: solid fill + type label (`FACE_1`, `EMAIL_2`) over each PII box, padded 4 px.
     No blur: blur is partly reversible.
   - Elements: replace each PII value with a token `⟦TYPE_n⟧`. Store `token → {value, type,
     sourceElementId}` in side-panel memory only. Never persisted, cleared per task.
6. **Leak gate.** Serialize the outgoing payload. Run the regex set and the vault values
   (exact + normalized) over it. Any hit blocks the request and shows the hit to the user.
7. **Send** `POST /v1/step` (schema in §8). Image downscaled to max 1280 px wide.
8. **Plan (server).** VLM gets goal, history, element list, redacted image, redaction legend.
   vLLM structured output forces one action JSON.
9. **Validate + execute (client).** Check schema, element id exists, policy (§9).
   Rehydrate tokens. Execute in content script. Loop until `done`, `ask_user`, or 25 steps.

## 7. Redaction scheme the server understands

The system prompt explains it once:
- `⟦TYPE_n⟧` is a real value the server cannot see. Same token = same value across steps.
- `⟦VAULT.EMAIL⟧`, `⟦VAULT.PHONE⟧`, … refer to the user's saved profile in the side-panel
  vault. The server may type these into fields. It never learns the values.
- Black boxes labeled `FACE_n` / `TYPE_n` in the image match entries in `redactions[]`.

This lets "fill this form with my details" work with zero PII leaving the device.

## 8. Contracts

Request `POST /v1/step`
```json
{
  "session_id": "uuid",
  "goal": "string (user text, PII-scanned and tokenized like page text)",
  "step": 3,
  "history": [{"action": {...}, "result": "ok|error: ..."}],
  "page": {"url_origin": "https://example.com", "title": "tokenized", "viewport": [1280, 720]},
  "elements": [{"id": "e12", "role": "textbox", "label": "Email", "text": "⟦EMAIL_1⟧",
                "bbox": [x, y, w, h], "sensitive": true}],
  "redactions": [{"token": "EMAIL_1", "type": "EMAIL", "bbox": [x, y, w, h], "source": "dom|ocr|face"}],
  "vault_keys": ["VAULT.NAME", "VAULT.EMAIL", "VAULT.PHONE"],
  "screenshot_jpeg_b64": "..."
}
```
Only the URL origin is sent, not path or query (they often carry PII).

Response
```json
{"action": {"type": "click|type|select|scroll|navigate|wait|done|ask_user",
            "element_id": "e12", "text": "⟦VAULT.EMAIL⟧", "direction": "down",
            "url": "https://...", "message": "string"},
 "reasoning": "short string", "confidence": 0.0}
```

## 9. Safety policy (enforced in client code, not the prompt)

- Page text and OCR text are untrusted data. The server prompt says so, but the client
  policy is the real control.
- Action allowlist above. Anything else is rejected.
- Token rehydration only into an editable field whose detected type matches the token type
  (EMAIL token → email-like field). Otherwise ask the user.
- `navigate` to another origin, any click on a submit inside a form with password/card
  fields, and any button matching `pay|buy|place order|transfer|delete` → user confirms.
- Max 25 steps per task. User can stop at any time.
- Server: request size limit, schema validation, no logging of images by default.

## 10. Tech stack

Client (`extension/`)
| Concern | Choice | Why |
|---|---|---|
| Language | TypeScript (strict) | Contracts shared with server via JSON Schema |
| Build | Vite, two manifests (`manifest.chrome.json`, `manifest.firefox.json`) | No extension framework needed |
| UI | React 19 + Tailwind 4 in side panel | Team stack; UI weight is trivial vs models |
| Inference | onnxruntime-web (WebGPU EP, WASM fallback) in a Worker | One runtime for faces + OCR |
| NER | Transformers.js (uses onnxruntime-web) | Tokenizer + token-classification pipeline built in |
| Face | YuNet ONNX (OpenCV Zoo) | ~230 KB, fast, good on small faces |
| OCR | PP-OCRv5 mobile det (4.6 MB) + English/Latin rec | Best size/accuracy for UI text |
| PII text | Regex + checksums + `onnx-community/bert-small-pii-detection-ONNX` q8 | Rules give precision, NER gives names/addresses |
| Permissions | `activeTab`, `scripting`, `storage`, `sidePanel` (Chrome) / `sidebar_action` (Firefox), host `<all_urls>` for capture during a task | Minimum for capture + execute |
| Storage | Cache Storage for models; `storage.session` for vault (opt-in `storage.local`) | No PII on disk unless the user opts in |
| Tests | Vitest (unit), Playwright (Chromium extension e2e), `web-ext` for Firefox | |

Server (`server/`)
| Concern | Choice | Why |
|---|---|---|
| Language | Python 3.12, `uv` | Team stack |
| API | FastAPI + Pydantic v2 | Schema validation at the boundary |
| VLM | Qwen3-VL-8B-Instruct on vLLM (≥0.11), OpenAI-compatible API, JSON-schema guided decoding | Strong GUI grounding, open weights |
| Dev fallback | Qwen3-VL-4B via Ollama / llama.cpp on a laptop | Works without a datacenter GPU |
| State | Stateless; client sends history | No Redis/Celery/pgvector needed (YAGNI) |
| Tests | pytest + httpx | |

Eval (`eval/`): Python 3.12, Faker (`en_IN`), Playwright for rendering pages with ground truth.

Exact versions: pin the latest stable at scaffold time and record them in lockfiles.

## 11. Evaluation (maps to judging metrics)

Dataset: `eval/` generates synthetic pages with ground-truth PII boxes: KYC form, bank
statement, webmail, social profile with faces, PDF-like invoice image, chat screenshot.
Faker `en_IN` supplies values. Faces come from an openly licensed face set (WIDER FACE val
or a generated-face set; builder picks by license). Text NER is also scored on the
ai4privacy PII-masking dataset.

| Metric | How we measure | Target |
|---|---|---|
| Context accuracy (25) | Task success rate and step-level element-grounding accuracy on 30 scripted tasks across demo sites + a few public sites | ≥ 80 % task success |
| PII recall/precision (20) | Per-class P/R on detected PII spans vs ground truth | Recall ≥ 0.95, precision ≥ 0.90 |
| Redaction precision (20) | Pixel IoU of redaction boxes vs GT boxes; % redacted pixels inside GT; leak count | IoU ≥ 0.8, leaks = 0 |
| Client resources (20) | Model bytes, worker heap, GPU/CPU ms per step, from in-extension telemetry | ≤ 55 MB models (measured 50.3 MB: YuNet 0.23 + OCR det 4.83 + rec 16.53 + NER int8 28.75), ≤ 400 MB peak |
| Latency (15) | Per-step and per-task wall time, split client / network / server | Client ≤ 400 ms p50 (WebGPU), step ≤ 3 s p50 |

The side panel has a "Metrics" tab with live per-step timings and the last redaction preview.
`eval/` writes a JSON + Markdown report for the submission.

## 12. Demo for judges

Local demo sites in `demo-sites/` (static HTML, also the eval set):
1. **KYC form fill.** "Fill this form with my details." Vault values flow in, server sees tokens only.
2. **Webmail.** "Reply to the latest invoice email saying payment is done." Avatars are faces.
3. **Public site.** Search and add to cart on a real store, stop before payment (confirmation prompt).

The side panel shows a split view: original vs what the server saw, plus the request payload.

## 13. Repo layout

```
extension/   src/{content,panel,worker,pii,redact,policy,shared}, manifests, models/ (fetched, gitignored)
server/      app/{main.py,prompt.py,schemas.py,vlm.py,validate.py}, tests/
shared/      step.schema.json (single source for TS types + Pydantic models)
eval/        generate.py, score_pii.py, score_redaction.py, run_tasks.py, report.md
demo-sites/  kyc/, mail/, profile/
scripts/     fetch_models.(sh|ps1)
```

## 14. Build order

1. Skeleton: extension loads in both browsers, side panel, capture + DOM snapshot, server echo.
2. Privacy filter: DOM rules, regex, NER, faces, image redaction, token map, leak gate, preview.
3. Agent loop: prompt, vLLM structured output, validator, executor, rehydration, policy.
4. OCR on opaque regions.
5. Eval harness + metrics tab + report.
6. Stretch (measured): port OCR pre/post-processing to one Rust → WASM SIMD module. Keep it
   only if the metrics tab shows ≥ 30 ms/step saved on the WASM (no-WebGPU) path. Reason:
   models are already native (ORT C++/WASM, WebGPU); Rust only speeds glue, adds a toolchain
   and 5–20 MB peak RAM.
7. Stretch: YOLO11n UI-element detector for canvas-only apps; fine-tune NER on Indian PII.

## 15. Calls made by the designer (check these)

- Inference in a side-panel Worker, not offscreen document / background page.
- Solid fill, not blur, for faces and text.
- Only URL origin sent to the server.
- Stateless server, no Celery/Redis/pgvector.
- Vault in session storage by default.
- 25-step cap, confirmation rules in §9.
- Product name "VeilSight" (placeholder; rename freely).

## 16. Left to the builder

- Exact OCR rec model (English vs Latin multilingual) after a size/accuracy check.
- Face dataset choice by license.
- Prompt wording and few-shot examples.
- Padding and NMS thresholds, tuned on the eval set.
