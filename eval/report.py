"""Render eval/out/scores.json as eval/out/report.md, one table per SIH judging metric.

uv run python report.py
"""

import json
import platform
from pathlib import Path
from typing import Any

OUT = Path(__file__).resolve().parent / "out"
MODEL_MB = 50.34  # extension/public/models onnx total (scripts/fetch-models.mjs)

TARGETS = {
    "detection_recall": (0.95, ">="),
    "redaction_precision": (0.90, ">="),
    "mean_iou": (0.80, ">="),
    "leaks": (0, "=="),
    "client_ms_p50": (400, "<="),
    "step_ms_p50": (3000, "<="),
}


def verdict(name: str, value: float | None) -> str:
    if value is None:
        return "not measured"
    target, op = TARGETS[name]
    ok = value >= target if op == ">=" else value <= target if op == "<=" else value == target
    return f"{'PASS' if ok else 'FAIL'} (target {op} {target})"


def fmt(v: Any) -> str:
    return "n/a" if v is None else f"{v:.3f}" if isinstance(v, float) else str(v)


def main() -> None:
    s = json.loads((OUT / "scores.json").read_text(encoding="utf-8"))
    lines = [
        "# VeilSight evaluation report",
        "",
        f"Pages: {s['pages']} synthetic pages (eval/generate.py, Faker en_IN). Host: {platform.platform()}.",
        "Context accuracy (task success on real tasks) comes from `npx playwright test e2e/agent.spec.ts` against a live planner.",
        "",
        "## PII detection (recall / precision) — 20%",
        "",
        "| Metric | Value | Verdict |",
        "|---|---|---|",
        f"| Detection recall (any redaction covers it) | {fmt(s['detection_recall'])} | {verdict('detection_recall', s['detection_recall'])} |",
        f"| Typed recall (same PII type) | {fmt(s['typed_recall'])} | — |",
        f"| Redaction precision (redactions that hit real PII) | {fmt(s['redaction_precision'])} | {verdict('redaction_precision', s['redaction_precision'])} |",
        "",
        "| Class | Recall | Detected / total |",
        "|---|---|---|",
        *[f"| {c} | {fmt(v['recall'])} | {v['detected']} / {v['total']} |" for c, v in s["per_class"].items()],
        "",
        "## Redaction precision — 20%",
        "",
        "| Metric | Value | Verdict |",
        "|---|---|---|",
        f"| Pixel precision | {fmt(s['pixel_precision'])} | — |",
        f"| Pixel recall | {fmt(s['pixel_recall'])} | — |",
        f"| Mean IoU | {fmt(s['mean_iou'])} | {verdict('mean_iou', s['mean_iou'])} |",
        f"| Leaked values in requests | {s['leaks']} | {verdict('leaks', s['leaks'])} |",
        "",
        "## Client resources — 20%",
        "",
        (
            f"On-device models: {MODEL_MB} MB (YuNet 0.23, PP-OCRv5 det 4.83 + rec 16.53, BERT-small PII int8 28.75). "
            "Heap and backend per step: panel Metrics tab → Export JSON."
        ),
        "",
        "## Latency — 15%",
        "",
        "| Metric | Value | Verdict |",
        "|---|---|---|",
        f"| Client time to request (p50, warm) | {fmt(s['client_ms_p50'])} ms | {verdict('client_ms_p50', s['client_ms_p50'])} |",
        f"| Full step incl. planner (p50, fake planner) | {fmt(s['step_ms_p50'])} ms | {verdict('step_ms_p50', s['step_ms_p50'])} |",
        "",
    ]
    (OUT / "report.md").write_text("\n".join(lines), encoding="utf-8")
    print(f"wrote {OUT / 'report.md'}")


if __name__ == "__main__":
    main()
