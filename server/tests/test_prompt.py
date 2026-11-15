from app.prompt import SYSTEM_PROMPT, build_messages
from app.schemas import Action, HistoryEntry, StepRequest

from .conftest import load


def req() -> StepRequest:
    return StepRequest.model_validate(load("valid/step_request_full.json"))


def test_system_prompt_states_token_scheme_and_untrusted_rule() -> None:
    assert "⟦TYPE_n⟧" in SYSTEM_PROMPT
    assert "⟦VAULT." in SYSTEM_PROMPT
    assert "untrusted" in SYSTEM_PROMPT.lower()
    msgs = build_messages(req())
    assert msgs[0]["role"] == "system"
    assert msgs[0]["content"] == SYSTEM_PROMPT


def test_user_message_lists_every_element_once() -> None:
    r = req()
    text = build_messages(r)[1]["content"][0]["text"]  # type: ignore[index]
    for e in r.elements:
        assert text.count(f"\n{e.id} |") == 1
    assert "e6 | textbox | Aadhaar | ⟦AADHAAR_1⟧ | sensitive" in text


def test_only_last_8_history_entries() -> None:
    r = req()
    r.history = [HistoryEntry(action=Action(type="scroll", direction="down"), result=f"ok {i}") for i in range(12)]
    text = build_messages(r)[1]["content"][0]["text"]  # type: ignore[index]
    assert "ok 11" in text and "ok 4" in text
    assert "ok 3" not in text


def test_image_part_present_exactly_once() -> None:
    parts = build_messages(req())[1]["content"]
    images = [p for p in parts if p["type"] == "image_url"]  # type: ignore[union-attr,index]
    assert len(images) == 1
    assert images[0]["image_url"]["url"].startswith("data:image/jpeg;base64,")  # type: ignore[index]
