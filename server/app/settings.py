from pydantic import AnyHttpUrl, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """All config comes from VEILSIGHT_* environment variables."""

    model_config = SettingsConfigDict(env_prefix="VEILSIGHT_", extra="ignore")

    vlm_base_url: AnyHttpUrl
    vlm_model: str = "Qwen/Qwen3-VL-8B-Instruct-FP8"
    vlm_api_key: SecretStr = SecretStr("EMPTY")
    vlm_timeout_s: float = 20.0
    api_key: SecretStr
    max_body_bytes: int = 6_291_456
    # Extension origins, e.g. chrome-extension://<id>, moz-extension://<uuid>. JSON list in env.
    allowed_origins: list[str] = []
