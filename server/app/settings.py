from pathlib import Path
from typing import Literal, Self

from pydantic import AnyHttpUrl, Field, SecretStr, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

ClefModel = Literal["clef-flash", "clef"]

# server/.env, wherever uvicorn is started from.
ENV_FILE = Path(__file__).resolve().parents[1] / ".env"


class Settings(BaseSettings):
    """All config comes from VEILSIGHT_* environment variables."""

    # Real environment variables win over server/.env. Empty values (unfilled placeholders) count as missing.
    # hide_input_in_errors: a misconfigured start must not print the API keys into logs.
    model_config = SettingsConfigDict(
        env_prefix="VEILSIGHT_",
        env_file=ENV_FILE,
        env_file_encoding="utf-8",
        env_ignore_empty=True,
        extra="ignore",
        hide_input_in_errors=True,
    )

    # Planner backend: an OpenAI-compatible server (vLLM, Ollama) or Cloudflare Workers AI Clef.
    vlm_provider: Literal["openai", "clef"] = "openai"

    # openai provider
    vlm_base_url: AnyHttpUrl | None = None
    vlm_model: str = "Qwen/Qwen3-VL-8B-Instruct-FP8"
    vlm_api_key: SecretStr = SecretStr("EMPTY")
    vlm_timeout_s: float = 20.0

    # clef provider (Cloudflare Workers AI)
    cf_account_id: str | None = Field(default=None, pattern=r"^[A-Za-z0-9]{1,64}$")
    cf_api_token: SecretStr | None = None
    clef_model: ClefModel = "clef-flash"
    clef_escalate_model: ClefModel | None = "clef"
    clef_escalate_below: float = Field(default=0.5, ge=0.0, le=1.0)
    clef_ask_below: float = Field(default=0.3, ge=0.0, le=1.0)
    text_model: str = "@cf/google/gemma-4-26b-a4b-it"
    cf_timeout_s: float = 15.0

    api_key: SecretStr
    max_body_bytes: int = 6_291_456
    # Extension origins, e.g. chrome-extension://<id>, moz-extension://<uuid>. JSON list in env.
    allowed_origins: list[str] = []

    @model_validator(mode="after")
    def _provider_fields(self) -> Self:
        if self.vlm_provider == "openai" and self.vlm_base_url is None:
            raise ValueError("vlm_base_url is required when vlm_provider is openai")
        if self.vlm_provider == "clef":
            if not self.cf_account_id:
                raise ValueError("cf_account_id is required when vlm_provider is clef")
            if self.cf_api_token is None or not self.cf_api_token.get_secret_value():
                raise ValueError("cf_api_token is required when vlm_provider is clef")
        if self.clef_ask_below > self.clef_escalate_below:
            raise ValueError("clef_ask_below must not exceed clef_escalate_below")
        return self
