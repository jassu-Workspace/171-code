# VeilSight evaluation report

Pages: 60 synthetic pages (eval/generate.py, Faker en_IN). Host: Windows-11-10.0.28120-SP0.
Context accuracy (task success on real tasks) comes from `npx playwright test e2e/agent.spec.ts` against a live planner.

## PII detection (recall / precision) — 20%

| Metric | Value | Verdict |
|---|---|---|
| Detection recall (any redaction covers it) | 0.988 | PASS (target >= 0.95) |
| Typed recall (same PII type) | 0.964 | — |
| Redaction precision (redactions that hit real PII) | 0.985 | PASS (target >= 0.9) |

| Class | Recall | Detected / total |
|---|---|---|
| AADHAAR | 1.000 | 20 / 20 |
| ADDRESS | 1.000 | 10 / 10 |
| BANK_ACCOUNT | 1.000 | 10 / 10 |
| DOB | 1.000 | 10 / 10 |
| EMAIL | 1.000 | 40 / 40 |
| FACE | 1.000 | 20 / 20 |
| IFSC | 1.000 | 10 / 10 |
| OTHER | 1.000 | 10 / 10 |
| PAN | 1.000 | 20 / 20 |
| PASSWORD | 1.000 | 10 / 10 |
| PERSON | 0.925 | 37 / 40 |
| PHONE | 1.000 | 40 / 40 |
| UPI | 1.000 | 10 / 10 |

## Redaction precision — 20%

| Metric | Value | Verdict |
|---|---|---|
| Pixel precision | 0.834 | — |
| Pixel recall | 0.978 | — |
| Mean IoU | 0.820 | PASS (target >= 0.8) |
| Leaked values in requests | 0 | PASS (target == 0) |

## Client resources — 20%

On-device models: 50.34 MB (YuNet 0.23, PP-OCRv5 det 4.83 + rec 16.53, BERT-small PII int8 28.75). Heap and backend per step: panel Metrics tab → Export JSON.

## Latency — 15%

| Metric | Value | Verdict |
|---|---|---|
| Client time to request (p50, warm) | 441.000 ms | FAIL (target <= 400) |
| Full step incl. planner (p50, fake planner) | 542.000 ms | PASS (target <= 3000) |
