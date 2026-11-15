import pytest

from app.schemas import Action, StepRequest, StepResponse
from app.validate import ActionInvalid, validate_action

from .conftest import load


@pytest.fixture
def req() -> StepRequest:
    return StepRequest.model_validate(load("valid/step_request_full.json"))


def resp(**action: object) -> StepResponse:
    return StepResponse(action=Action.model_validate(action))


def test_known_vault_token_into_known_element_is_valid(req: StepRequest) -> None:
    out = validate_action(resp(type="type", element_id="e5", text="⟦VAULT.EMAIL⟧"), req)
    assert out.action.text == "⟦VAULT.EMAIL⟧"


def test_token_not_in_request_is_invalid(req: StepRequest) -> None:
    with pytest.raises(ActionInvalid, match="token"):
        validate_action(resp(type="type", element_id="e5", text="⟦EMAIL_7⟧"), req)


def test_unknown_element_is_invalid(req: StepRequest) -> None:
    with pytest.raises(ActionInvalid, match="element"):
        validate_action(resp(type="click", element_id="e999"), req)


def test_click_without_element_is_invalid(req: StepRequest) -> None:
    with pytest.raises(ActionInvalid):
        validate_action(resp(type="click"), req)


def test_plain_http_navigate_is_invalid(req: StepRequest) -> None:
    with pytest.raises(ActionInvalid, match="https"):
        validate_action(resp(type="navigate", url="http://example.com/"), req)


def test_https_and_localhost_navigate_are_valid(req: StepRequest) -> None:
    validate_action(resp(type="navigate", url="https://example.com/a"), req)
    validate_action(resp(type="navigate", url="http://localhost:5173/store/"), req)


def test_scroll_defaults_to_down(req: StepRequest) -> None:
    assert validate_action(resp(type="scroll"), req).action.direction == "down"
