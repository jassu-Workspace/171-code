import pytest

from score import aggregate, score_run


def run(truth, redactions, leaks=None, inner=100, out=100):  # type: ignore[no-untyped-def]
    return {
        "page": "p",
        "template": "t",
        "innerWidth": inner,
        "outW": out,
        "outH": out,
        "truth": truth,
        "redactions": redactions,
        "leaks": leaks or [],
        "clientMs": 300.0,
        "stepMs": 2000.0,
    }


def gt(t, x, y, w, h):  # type: ignore[no-untyped-def]
    return {"type": t, "tag": "span", "value": "v", "rect": {"x": x, "y": y, "w": w, "h": h}}


def red(t, x, y, w, h, source="dom"):  # type: ignore[no-untyped-def]
    return {"type": t, "bbox": [x, y, w, h], "source": source, "token": f"{t}_1"}


def test_perfect_redaction_scores_one() -> None:
    s = score_run(run([gt("EMAIL", 0, 0, 10, 10)], [red("EMAIL", 0, 0, 10, 10)]))
    assert s["detected"] == 1 and s["typed"] == 1 and s["gt"] == 1
    assert s["tp_redactions"] == 1 and s["redactions"] == 1
    assert s["pixel_precision"] == pytest.approx(1.0) and s["pixel_recall"] == pytest.approx(1.0)
    assert s["iou"] == pytest.approx(1.0)


def test_half_covered_box_has_pixel_recall_half() -> None:
    s = score_run(run([gt("EMAIL", 0, 0, 10, 10)], [red("EMAIL", 0, 0, 10, 5)]))
    assert s["pixel_recall"] == pytest.approx(0.5)
    assert s["pixel_precision"] == pytest.approx(1.0)
    assert s["detected"] == 1


def test_false_positive_and_type_mismatch() -> None:
    s = score_run(run([gt("PERSON", 0, 0, 10, 10)], [red("ADDRESS", 0, 0, 10, 10), red("EMAIL", 50, 50, 10, 10)]))
    assert s["detected"] == 1 and s["typed"] == 0
    assert s["tp_redactions"] == 1 and s["redactions"] == 2


def test_scale_maps_css_to_output_pixels() -> None:
    s = score_run(run([gt("PHONE", 0, 0, 10, 10)], [red("PHONE", 0, 0, 5, 5)], out=50))
    assert s["pixel_recall"] == pytest.approx(1.0)


def test_image_ground_truth_needs_ocr_or_face_redaction() -> None:
    img = {"type": "OTHER", "tag": "img", "value": "", "rect": {"x": 0, "y": 0, "w": 50, "h": 50}}
    assert score_run(run([img], [red("EMAIL", 5, 5, 10, 5, "ocr")]))["detected"] == 1
    assert score_run(run([img], [red("EMAIL", 5, 5, 10, 5, "dom")]))["detected"] == 0


def test_aggregate_micro_averages_and_counts_leaks() -> None:
    a = aggregate([run([gt("EMAIL", 0, 0, 10, 10)], [red("EMAIL", 0, 0, 10, 10)]), run([gt("EMAIL", 0, 0, 10, 10)], [], leaks=["EMAIL"])])
    assert a["detection_recall"] == pytest.approx(0.5)
    assert a["leaks"] == 1
    assert a["per_class"]["EMAIL"]["recall"] == pytest.approx(0.5)
