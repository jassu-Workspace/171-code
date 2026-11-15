import tempfile
from pathlib import Path

import pytest
from pydantic import ValidationError

from app.clef import ClefVlm
from app.main import build_vlm
from app.settings import Settings
from app.vlm import OpenAICompatVlm


def _tmp_env() -> Path:
    return Path(tempfile.mkdtemp()) / ".env"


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


def test_settings_load_from_an_env_file() -> None:
    env = _tmp_env()
    env.write_text(
        "VEILSIGHT_VLM_PROVIDER=clef\n"
        "VEILSIGHT_CF_ACCOUNT_ID=abc123\n"
        "VEILSIGHT_CF_API_TOKEN=tok\n"
        "VEILSIGHT_API_KEY=kkkkkkkkkkkkkkkkkkkk\n"
        'VEILSIGHT_ALLOWED_ORIGINS=["chrome-extension://abcdefghijklmnop"]\n',
        encoding="utf-8",
    )
    s = Settings(_env_file=env)  # type: ignore[call-arg]
    assert s.vlm_provider == "clef"
    assert s.cf_account_id == "abc123"
    assert s.allowed_origins == ["chrome-extension://abcdefghijklmnop"]


def test_empty_placeholders_in_env_file_mean_missing() -> None:
    env = _tmp_env()
    env.write_text(
        "VEILSIGHT_VLM_PROVIDER=clef\nVEILSIGHT_CF_ACCOUNT_ID=\nVEILSIGHT_CF_API_TOKEN=\nVEILSIGHT_API_KEY=kkkkkkkkkk\n",
        encoding="utf-8",
    )
    with pytest.raises(ValidationError, match="cf_account_id is required"):
        Settings(_env_file=env)  # type: ignore[call-arg]


def test_default_env_file_is_the_server_folder() -> None:
    from app.settings import ENV_FILE

    assert ENV_FILE == Path(__file__).resolve().parents[1] / ".env"
