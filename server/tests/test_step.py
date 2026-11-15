import json
from collections.abc import Callable

from fastapi.testclient import TestClient

from app.schemas import Action, StepResponse
from app.vlm import VlmError

from .conftest import API_KEY, FakeVlm, load

AUTH = {"Authorization": f"Bearer {API_KEY}"}
Make = Callable[[FakeVlm], TestClient]


def click(element: str) -> StepResponse:
    return StepResponse(action=Action(type="click", element_id=element), reasoning="submit", confidence=0.9)


def test_healthz(make_client: Make) -> None:
    assert make_client(FakeVlm()).get("/healthz").json() == {"status": "ok"}


def test_rejects_missing_or_wrong_key(make_client: Make) -> None:
    c = make_client(FakeVlm(click("e9")))
    body = load("valid/step_request_full.json")
    assert c.post("/v1/step", json=body).status_code == 401
    assert c.post("/v1/step", json=body, headers={"Authorization": "Bearer nope"}).status_code == 401


def test_rejects_oversized_body_before_parsing(make_client: Make) -> None:
    vlm = FakeVlm(click("e9"))
    big = b'{"x":"' + b"a" * (7 * 1024 * 1024) + b'"}'
    r = make_client(vlm).post("/v1/step", content=big, headers={**AUTH, "Content-Type": "application/json"})
    assert r.status_code == 413
    assert vlm.calls == []


def test_schema_error_is_422_without_echoing_input(make_client: Make) -> None:
    body = load("invalid/request_path_in_origin.json")
    r = make_client(FakeVlm()).post("/v1/step", json=body, headers=AUTH)
    assert r.status_code == 422
    assert "account?id=42" not in r.text


def test_valid_click_passes_through(make_client: Make) -> None:
    r = make_client(FakeVlm(click("e9"))).post("/v1/step", json=load("valid/step_request_full.json"), headers=AUTH)
    assert r.status_code == 200
    assert r.json()["action"] == {"type": "click", "element_id": "e9"}


def test_unknown_element_retries_then_asks_user(make_client: Make) -> None:
    vlm = FakeVlm(click("e999"), click("e998"))
    r = make_client(vlm).post("/v1/step", json=load("valid/step_request_full.json"), headers=AUTH)
    assert r.status_code == 200
    assert r.json()["action"]["type"] == "ask_user"
    assert len(vlm.calls) == 2


def test_vlm_failure_twice_asks_user(make_client: Make) -> None:
    vlm = FakeVlm(VlmError("down"), VlmError("down"))
    r = make_client(vlm).post("/v1/step", json=load("valid/step_request_full.json"), headers=AUTH)
    assert r.json()["action"]["type"] == "ask_user"


def test_vlm_failure_then_success_returns_action(make_client: Make) -> None:
    vlm = FakeVlm(VlmError("blip"), click("e9"))
    r = make_client(vlm).post("/v1/step", json=load("valid/step_request_full.json"), headers=AUTH)
    assert r.json()["action"]["element_id"] == "e9"


def test_cors_allows_only_configured_origin(make_client: Make) -> None:
    c = make_client(FakeVlm())
    pre = {"Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "authorization,content-type"}
    ok = c.options("/v1/step", headers={"Origin": "chrome-extension://abcdefghijklmnop", **pre})
    bad = c.options("/v1/step", headers={"Origin": "https://evil.example", **pre})
    assert ok.headers.get("access-control-allow-origin") == "chrome-extension://abcdefghijklmnop"
    assert "access-control-allow-origin" not in bad.headers
    assert json.dumps(dict(bad.headers)).find("evil") == -1
