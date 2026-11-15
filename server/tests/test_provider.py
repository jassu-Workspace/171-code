import pytest
from pydantic import ValidationError

from app.clef import ClefVlm
from app.main import build_vlm
from app.settings import Settings
from app.vlm import OpenAICompatVlm


def test_default_provider_is_openai_and_needs_base_url() -> None:
    with pytest.raises(ValidationError, match="vlm_base_url"):
        Settings(api_key="k" * 20)  # type: ignore[arg-type]
    s = Settings(api_key="k" * 20, vlm_base_url="http://localhost:11434/v1")  # type: ignore[arg-type]
    assert s.vlm_provider == "openai"
    assert isinstance(build_vlm(s), OpenAICompatVlm)


def test_clef_provider_needs_account_and_token_but_no_base_url() -> None:
    with pytest.raises(ValidationError, match="cf_account_id"):
        Settings(api_key="k" * 20, vlm_provider="clef")  # type: ignore[arg-type]
    with pytest.raises(ValidationError, match="cf_api_token"):
        Settings(api_key="k" * 20, vlm_provider="clef", cf_account_id="abc123")  # type: ignore[arg-type]
    s = Settings(api_key="k" * 20, vlm_provider="clef", cf_account_id="abc123", cf_api_token="tok")  # type: ignore[arg-type]
    assert s.clef_model == "clef-flash"
    assert s.clef_escalate_model == "clef"
    assert s.text_model == "@cf/google/gemma-4-26b-a4b-it"
    assert isinstance(build_vlm(s), ClefVlm)


def test_clef_thresholds_are_bounded() -> None:
    base = {"api_key": "k" * 20, "vlm_provider": "clef", "cf_account_id": "a", "cf_api_token": "t"}
    with pytest.raises(ValidationError):
        Settings(**base, clef_escalate_below=1.5)  # type: ignore[arg-type]
    with pytest.raises(ValidationError, match="clef_ask_below"):
        Settings(**base, clef_escalate_below=0.3, clef_ask_below=0.5)  # type: ignore[arg-type]


def test_account_id_cannot_inject_into_the_url() -> None:
    with pytest.raises(ValidationError, match="cf_account_id"):
        Settings(api_key="k" * 20, vlm_provider="clef", cf_account_id="abc/../x", cf_api_token="t")  # type: ignore[arg-type]


def test_config_errors_never_echo_secret_values() -> None:
    with pytest.raises(ValidationError) as e:
        Settings(api_key="super-secret-key-value", vlm_provider="clef", cf_api_token="cf-secret-token")  # type: ignore[arg-type]
    assert "super-secret-key-value" not in str(e.value)
    assert "cf-secret-token" not in str(e.value)
