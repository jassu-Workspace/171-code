"""Score eval runs (eval/out/runs.json, written by extension/e2e/eval.spec.ts) against data-pii ground truth.

    uv run python score.py            # writes eval/out/scores.json

Detection: a ground-truth item counts as detected if any redaction box overlaps it (typed: with the same type).
Image ground truth (tag img) needs an OCR or FACE redaction inside it. Pixel metrics rasterize both sets of boxes
at the screenshot resolution that was sent.
"""

import json
from collections import defaultdict
from pathlib import Path
from typing import Any

import numpy as np

OUT = Path(__file__).resolve().parent / "out"
Run = dict[str, Any]


def _gt_box(item: dict[str, Any], k: float) -> tuple[float, float, float, float]:
    r = item["rect"]
    return r["x"] * k, r["y"] * k, r["w"] * k, r["h"] * k


def _overlap(a: tuple[float, float, float, float], b: list[float]) -> bool:
    return a[0] < b[0] + b[2] and b[0] < a[0] + a[2] and a[1] < b[1] + b[3] and b[1] < a[1] + a[3]


def _mask(boxes: list[tuple[float, float, float, float]], w: int, h: int) -> np.ndarray:
    m = np.zeros((h, w), dtype=bool)
    for x, y, bw, bh in boxes:
        x0, y0 = max(0, int(np.floor(x))), max(0, int(np.floor(y)))
        x1, y1 = min(w, int(np.ceil(x + bw))), min(h, int(np.ceil(y + bh)))
        if x1 > x0 and y1 > y0:
            m[y0:y1, x0:x1] = True
    return m


def _hits(item: dict[str, Any], box: tuple[float, float, float, float], r: dict[str, Any]) -> bool:
    if not _overlap(box, r["bbox"]):
        return False
    if item["tag"] == "img":
        return r["source"] == "ocr" or (item["type"] == "FACE" and r["type"] == "FACE")
    return True


def score_run(run: Run) -> dict[str, Any]:
    k = run["outW"] / run["innerWidth"]
    w, h = int(run["outW"]), int(run["outH"])
    truth, reds = run["truth"], run["redactions"]
    gt_boxes = [_gt_box(t, k) for t in truth]
    detected = typed = 0
    per_class: dict[str, list[int]] = defaultdict(lambda: [0, 0])  # [detected, total]
    for t, box in zip(truth, gt_boxes, strict=True):
        hit = [r for r in reds if _hits(t, box, r)]
        per_class[t["type"]][1] += 1
        if hit:
            detected += 1
            per_class[t["type"]][0] += 1
            typed += any(r["type"] == t["type"] for r in hit) or t["tag"] == "img"
    tp_reds = sum(any(_overlap(b, r["bbox"]) for b in gt_boxes) for r in reds)
    # Pixel metrics over text ground truth only: image GT is a whole picture, not a region to black out.
    text_gt = [b for t, b in zip(truth, gt_boxes, strict=True) if t["tag"] != "img"]
    g = _mask(text_gt, w, h)
    p = _mask([tuple(r["bbox"]) for r in reds if r["source"] == "dom"], w, h)
    inter, union = (g & p).sum(), (g | p).sum()
    return {
        "page": run["page"],
        "template": run["template"],
        "gt": len(truth),
        "detected": detected,
        "typed": int(typed),
        "redactions": len(reds),
        "tp_redactions": int(tp_reds),
        "pixel_precision": float(inter / p.sum()) if p.sum() else 1.0,
        "pixel_recall": float(inter / g.sum()) if g.sum() else 1.0,
        "iou": float(inter / union) if union else 1.0,
        "leaks": len(run["leaks"]),
        "per_class": {c: {"detected": d, "total": n} for c, (d, n) in per_class.items()},
        "clientMs": run.get("clientMs"),
        "stepMs": run.get("stepMs"),
    }


def aggregate(runs: list[Run]) -> dict[str, Any]:
    scores = [score_run(r) for r in runs]
    tot = lambda key: sum(s[key] for s in scores)
    classes: dict[str, list[int]] = defaultdict(lambda: [0, 0])
    for s in scores:
        for c, v in s["per_class"].items():
            classes[c][0] += v["detected"]
            classes[c][1] += v["total"]
    lat = [s["clientMs"] for s in scores if s["clientMs"] is not None]
    step = [s["stepMs"] for s in scores if s["stepMs"] is not None]
    return {
        "pages": len(scores),
        "detection_recall": tot("detected") / tot("gt") if tot("gt") else 1.0,
        "typed_recall": tot("typed") / tot("gt") if tot("gt") else 1.0,
        "redaction_precision": tot("tp_redactions") / tot("redactions") if tot("redactions") else 1.0,
        "pixel_precision": float(np.mean([s["pixel_precision"] for s in scores])) if scores else 1.0,
        "pixel_recall": float(np.mean([s["pixel_recall"] for s in scores])) if scores else 1.0,
        "mean_iou": float(np.mean([s["iou"] for s in scores])) if scores else 1.0,
        "leaks": tot("leaks"),
        "per_class": {c: {"recall": d / n if n else 1.0, "detected": d, "total": n} for c, (d, n) in sorted(classes.items())},
        "client_ms_p50": float(np.median(lat)) if lat else None,
        "step_ms_p50": float(np.median(step)) if step else None,
        "runs": scores,
    }


def main() -> None:
    runs = json.loads((OUT / "runs.json").read_text(encoding="utf-8"))
    result = aggregate(runs)
    (OUT / "scores.json").write_text(json.dumps(result, indent=2), encoding="utf-8")
    print(json.dumps({k: v for k, v in result.items() if k != "runs"}, indent=2))


if __name__ == "__main__":
    main()
