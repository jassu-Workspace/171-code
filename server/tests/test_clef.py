import asyncio
import json
from typing import Any

import httpx2
import pytest

from app.clef import ACTION_OPTIONS, ClefVlm, TextWriter, goal_phrases
from app.schemas import ElementOut, StepRequest
from app.settings import Settings
from app.vlm import VlmError

from .conftest import load

ACCOUNT = "abc123"


def settings(**over: Any) -> Settings:
    base: dict[str, Any] = {
        "api_key": "k" * 20,
        "vlm_provider": "clef",
        "cf_account_id": ACCOUNT,
        "cf_api_token": "tok",
    }
    return Settings(**(base | over))


def req(**over: Any) -> StepRequest:
    data = load("valid/step_request_full.json")
    data.update(over)
    return StepRequest.model_validate(data)


def choice(option: str, conf: float = 0.9) -> dict[str, Any]:
    return {"type": "choice", "choice": option, "probabilities": {option: conf}, "confidence": conf}


def envelope(answers: dict[str, Any], model: str = "clef-flash") -> dict[str, Any]:
    result = {"model": model, "answers": answers, "usage": {"input_tokens": 4000, "output_tokens": 0}}
    return {"result": result, "success": True, "errors": [], "messages": []}


class Recorder:
    """MockTransport handler: replays queued JSON bodies (or status codes), records requests."""

    def __init__(self, *replies: dict[str, Any] | int) -> None:
        self.replies = list(replies)
        self.requests: list[httpx2.Request] = []

    def __call__(self, request: httpx2.Request) -> httpx2.Response:
        self.requests.append(request)
        reply = self.replies.pop(0)
        if isinstance(reply, int):
            return httpx2.Response(reply, json={"success": False, "errors": [{"code": reply, "message": "x"}]})
        return httpx2.Response(200, json=reply)

    def body(self, i: int = 0) -> dict[str, Any]:
        data: dict[str, Any] = json.loads(self.requests[i].content)
        return data


class FakeWriter:
    def __init__(self, text: str = "Payment done, thanks.") -> None:
        self.text = text
        self.calls = 0

    async def write(self, req: StepRequest, element: ElementOut) -> str:
        self.calls += 1
        return self.text


def vlm(rec: Recorder, s: Settings | None = None, writer: Any = None) -> ClefVlm:
    client = httpx2.AsyncClient(transport=httpx2.MockTransport(rec))
    return ClefVlm(s or settings(), http_client=client, text_writer=writer or FakeWriter())


def run(v: ClefVlm, r: StepRequest) -> Any:
    return asyncio.run(v.next_action(r))


# ---- request shape -------------------------------------------------------------------------------


def test_request_targets_the_account_model_with_bearer_token_and_image() -> None:
    rec = Recorder(envelope({"action": choice("wait"), "target": choice("none"), "text_source": choice("free_text")}))
    run(vlm(rec), req())
    r = rec.requests[0]
    assert str(r.url) == f"https://api.cloudflare.com/client/v4/accounts/{ACCOUNT}/ai/run/@cf/cloudflare/clef-flash"
    assert r.headers["authorization"] == "Bearer tok"
    body = rec.body()
    assert body["model"] == "clef-flash"
    assert body["images"] == [f"data:image/jpeg;base64,{req().screenshot_jpeg_b64}"]
    assert set(body["questions"]) == {"action", "target", "text_source"}


def test_questions_use_the_verified_option_shapes() -> None:
    rec = Recorder(envelope({"action": choice("wait"), "target": choice("none"), "text_source": choice("free_text")}))
    r = req()
    run(vlm(rec), r)
    q = rec.body()["questions"]
    assert q["action"]["type"] == "choice"
    assert list(q["action"]["criteria"]) == list(ACTION_OPTIONS)
    assert set(q["target"]["criteria"]) == {e.id for e in r.elements} | {"none"}
    assert q["target"]["criteria"]["e6"] == "textbox | Aadhaar | ⟦AADHAAR_1⟧"
    sources = set(q["text_source"]["criteria"])
    assert {"VAULT.NAME", "VAULT.EMAIL", "VAULT.PHONE", "AADHAAR_1", "free_text"} <= sources
    assert "FACE_1" not in sources  # a face is not something to type


def test_state_is_json_with_goal_history_legend_and_untrusted_rule() -> None:
    rec = Recorder(envelope({"action": choice("wait"), "target": choice("none"), "text_source": choice("free_text")}))
    run(vlm(rec), req())
    state = rec.body()["state"]
    assert state["goal"] == "Fill this form with my details"
    assert state["page"] == {"origin": "http://localhost:5173", "title": "KYC Form"}
    assert len(state["recent_actions"]) == 2
    assert any("untrusted" in rule for rule in state["rules"])
    assert {"token": "AADHAAR_1", "type": "AADHAAR"} in state["redactions"]


def test_target_options_are_capped_at_255_and_long_labels_trimmed() -> None:
    many = [
        {
            "id": f"e{i}",
            "role": "link",
            "label": "x" * 190,
            "text": "",
            "bbox": [0, 0, 1, 1],
            "sensitive": False,
            "editable": False,
        }
        for i in range(1, 301)
    ]
    rec = Recorder(envelope({"action": choice("wait"), "target": choice("none"), "text_source": choice("free_text")}))
    run(vlm(rec), req(elements=many))
    criteria = rec.body()["questions"]["target"]["criteria"]
    assert len(criteria) == 255
    assert "none" in criteria
    assert all(len(v) <= 120 for v in criteria.values())


def test_no_elements_means_no_target_question() -> None:
    rec = Recorder(envelope({"action": choice("wait"), "text_source": choice("free_text")}))
    run(vlm(rec), req(elements=[], redactions=[], vault_keys=[]))
    assert "target" not in rec.body()["questions"]
    assert "text_source" not in rec.body()["questions"]  # free_text would be the only option


# ---- answer mapping --------------------------------------------------------------------------------


def test_click_maps_to_element_with_min_confidence() -> None:
    rec = Recorder(
        envelope({"action": choice("click", 0.9), "target": choice("e9", 0.8), "text_source": choice("free_text")})
    )
    out = run(vlm(rec), req())
    assert out.action.type == "click" and out.action.element_id == "e9"
    assert out.confidence == pytest.approx(0.8)


@pytest.mark.parametrize(
    ("source", "expected"),
    [("VAULT.EMAIL", "⟦VAULT.EMAIL⟧"), ("AADHAAR_1", "⟦AADHAAR_1⟧")],
)
def test_type_uses_vault_or_page_tokens(source: str, expected: str) -> None:
    rec = Recorder(envelope({"action": choice("type"), "target": choice("e5"), "text_source": choice(source)}))
    out = run(vlm(rec), req())
    assert out.action.type == "type" and out.action.element_id == "e5" and out.action.text == expected


def test_type_uses_a_goal_phrase() -> None:
    r = req(goal='Search for "1TB SSD" please')
    rec = Recorder(envelope({"action": choice("type"), "target": choice("e5"), "text_source": choice("goal_1")}))
    out = run(vlm(rec), r)
    assert rec.body()["questions"]["text_source"]["criteria"]["goal_1"] == "1TB SSD"
    assert out.action.text == "1TB SSD"


def test_free_text_is_written_only_when_chosen() -> None:
    writer = FakeWriter("Payment done, thanks.")
    rec = Recorder(
        envelope({"action": choice("click"), "target": choice("e9"), "text_source": choice("free_text")}),
        envelope({"action": choice("type"), "target": choice("e5"), "text_source": choice("free_text")}),
    )
    v = vlm(rec, writer=writer)
    run(v, req())
    assert writer.calls == 0
    out = run(v, req())
    assert writer.calls == 1 and out.action.text == "Payment done, thanks."


@pytest.mark.parametrize(("option", "direction"), [("scroll_down", "down"), ("scroll_up", "up")])
def test_scroll_options_map_to_direction(option: str, direction: str) -> None:
    rec = Recorder(envelope({"action": choice(option), "target": choice("none"), "text_source": choice("free_text")}))
    out = run(vlm(rec), req())
    assert out.action.type == "scroll" and out.action.direction == direction


def test_element_action_without_target_asks_user() -> None:
    rec = Recorder(envelope({"action": choice("click"), "target": choice("none"), "text_source": choice("free_text")}))
    out = run(vlm(rec), req())
    assert out.action.type == "ask_user"


def test_done_has_a_fixed_message() -> None:
    rec = Recorder(envelope({"action": choice("done"), "target": choice("none"), "text_source": choice("free_text")}))
    out = run(vlm(rec), req())
    assert out.action.type == "done" and out.action.message


# ---- escalation ------------------------------------------------------------------------------------


def test_low_confidence_escalates_once_to_the_larger_model() -> None:
    rec = Recorder(
        envelope({"action": choice("click", 0.4), "target": choice("e9", 0.9), "text_source": choice("free_text")}),
        envelope(
            {"action": choice("click", 0.95), "target": choice("e9", 0.9), "text_source": choice("free_text")},
            model="clef",
        ),
    )
    out = run(vlm(rec), req())
    assert len(rec.requests) == 2
    assert str(rec.requests[1].url).endswith("/ai/run/@cf/cloudflare/clef")
    assert rec.body(1)["model"] == "clef"
    assert out.action.element_id == "e9" and out.confidence == pytest.approx(0.9)


def test_still_unsure_after_escalation_asks_user() -> None:
    rec = Recorder(
        envelope({"action": choice("click", 0.4), "target": choice("e9", 0.4), "text_source": choice("free_text")}),
        envelope(
            {"action": choice("click", 0.2), "target": choice("e9", 0.9), "text_source": choice("free_text")},
            model="clef",
        ),
    )
    out = run(vlm(rec), req())
    assert out.action.type == "ask_user"


def test_no_escalation_model_means_single_call() -> None:
    rec = Recorder(
        envelope({"action": choice("click", 0.4), "target": choice("e9", 0.9), "text_source": choice("free_text")})
    )
    out = run(vlm(rec, settings(clef_escalate_model=None)), req())
    assert len(rec.requests) == 1
    assert out.action.type == "click"  # 0.4 is above the 0.3 ask floor


# ---- errors ----------------------------------------------------------------------------------------


@pytest.mark.parametrize(
    "reply",
    [
        500,
        {"result": None, "success": False, "errors": [{"code": 5035, "message": "upgrade"}], "messages": []},
        envelope({"target": choice("e9")}),  # no action answer
        envelope(
            {"action": choice("fly"), "target": choice("e9"), "text_source": choice("free_text")}
        ),  # not an option
        envelope(
            {"action": choice("click"), "target": choice("e999"), "text_source": choice("free_text")}
        ),  # not an option
    ],
)
def test_bad_replies_raise_vlm_error(reply: dict[str, Any] | int) -> None:
    with pytest.raises(VlmError):
        run(vlm(Recorder(reply)), req())


# ---- goal phrases ----------------------------------------------------------------------------------


@pytest.mark.parametrize(
    ("goal", "phrases"),
    [
        ('Search for "1TB SSD" and add it', ["1TB SSD", "1TB SSD and add it"]),
        ("Reply that payment is done.", ["payment is done"]),
        ("type hello world", ["hello world"]),
        ("Click the first result", []),
        ("Write “Thanks, received” to Ravi", ["Thanks, received", "Thanks, received to Ravi"]),
    ],
)
def test_goal_phrases(goal: str, phrases: list[str]) -> None:
    assert goal_phrases(goal) == phrases


# ---- text writer -----------------------------------------------------------------------------------


def chat(content: str | None) -> dict[str, Any]:
    msg = {"role": "assistant", "content": content}
    return {
        "id": "c",
        "object": "chat.completion",
        "created": 0,
        "model": "m",
        "choices": [{"index": 0, "finish_reason": "stop", "message": msg}],
    }


def writer_with(content: str | None) -> tuple[TextWriter, list[httpx2.Request]]:
    seen: list[httpx2.Request] = []

    def handler(r: httpx2.Request) -> httpx2.Response:
        seen.append(r)
        return httpx2.Response(200, json=chat(content))

    return TextWriter(settings(), http_client=httpx2.AsyncClient(transport=httpx2.MockTransport(handler))), seen


def test_text_writer_calls_the_openai_compatible_endpoint() -> None:
    w, seen = writer_with('{"text": "Payment done, thanks."}')
    r = req()
    out = asyncio.run(w.write(r, r.elements[1]))
    assert out == "Payment done, thanks."
    assert str(seen[0].url) == f"https://api.cloudflare.com/client/v4/accounts/{ACCOUNT}/ai/v1/chat/completions"
    body = json.loads(seen[0].content)
    assert body["model"] == "@cf/google/gemma-4-26b-a4b-it"
    assert seen[0].headers["authorization"] == "Bearer tok"


@pytest.mark.parametrize("content", [None, "not json", '{"text": ""}', '{"text": "' + "x" * 600 + '"}'])
def test_text_writer_rejects_unusable_output(content: str | None) -> None:
    w, _ = writer_with(content)
    r = req()
    with pytest.raises(VlmError):
        asyncio.run(w.write(r, r.elements[1]))


# ---- through the real endpoint -----------------------------------------------------------------------


def test_step_endpoint_with_clef_returns_a_validated_action() -> None:
    from fastapi.testclient import TestClient

    from app.main import create_app

    from .conftest import API_KEY

    s = settings(api_key=API_KEY)
    rec = Recorder(envelope({"action": choice("type"), "target": choice("e5"), "text_source": choice("VAULT.EMAIL")}))
    client = TestClient(create_app(s, vlm(rec, s)))
    auth = {"Authorization": f"Bearer {API_KEY}"}
    r = client.post("/v1/step", json=load("valid/step_request_full.json"), headers=auth)
    assert r.status_code == 200
    assert r.json()["action"] == {"type": "type", "element_id": "e5", "text": "⟦VAULT.EMAIL⟧"}
    assert r.json()["reasoning"].startswith("clef:clef-flash")


# ---- live-test findings (2026-11-15) -------------------------------------------------------------------


def lopsided(option: str, prob: float, conf: float) -> dict[str, Any]:
    """Real Clef replies: `confidence` is far below the chosen option's probability (e.g. 0.60 vs 0.27)."""
    return {"type": "choice", "choice": option, "probabilities": {option: prob, "none": 1 - prob}, "confidence": conf}


def test_thresholds_use_the_chosen_option_probability_not_the_confidence_field() -> None:
    rec = Recorder(
        envelope(
            {
                "action": lopsided("type", 0.6, 0.27),
                "target": lopsided("e5", 0.7, 0.3),
                "text_source": lopsided("VAULT.EMAIL", 0.6, 0.2),
            }
        )
    )
    out = run(vlm(rec), req())
    assert len(rec.requests) == 1  # 0.6 ≥ 0.5: no escalation
    assert out.action.type == "type" and out.action.element_id == "e5"
    assert out.confidence == pytest.approx(0.6)


def test_text_writer_lists_tokens_in_bracket_form() -> None:
    w, seen = writer_with('{"text": "⟦VAULT.NAME⟧"}')
    r = req()
    asyncio.run(w.write(r, r.elements[0]))
    user = json.loads(seen[0].content)["messages"][1]["content"]
    assert "⟦VAULT.NAME⟧" in user and "⟦AADHAAR_1⟧" in user


@pytest.mark.parametrize(
    ("content", "expected"), [('{"text": "VAULT.NAME"}', "⟦VAULT.NAME⟧"), ('{"text": "AADHAAR_1"}', "⟦AADHAAR_1⟧")]
)
def test_text_writer_wraps_a_bare_token_name(content: str, expected: str) -> None:
    w, _ = writer_with(content)
    r = req()
    assert asyncio.run(w.write(r, r.elements[0])) == expected
