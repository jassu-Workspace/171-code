import json
from collections.abc import Callable
from pathlib import Path
from typing import Any

import pytest
from fastapi.testclient import TestClient

from app.main import create_app
from app.schemas import StepRequest, StepResponse
from app.settings import Settings
from app.vlm import VlmError

FIXTURES = Path(__file__).resolve().parents[2] / "shared" / "fixtures"
API_KEY = "test-key-0123456789"


def load(rel: str) -> dict[str, Any]:
    data: dict[str, Any] = json.loads((FIXTURES / rel).read_text(encoding="utf-8"))
    return data


class FakeVlm:
    """Replays queued responses (or raises queued errors); records requests."""

    def __init__(self, *responses: StepResponse | Exception) -> None:
        self.queue = list(responses)
        self.calls: list[StepRequest] = []

    async def next_action(self, req: StepRequest) -> StepResponse:
        self.calls.append(req)
        item = self.queue.pop(0) if self.queue else VlmError("no scripted response")
        if isinstance(item, Exception):
            raise item
        return item


@pytest.fixture(autouse=True)
def _no_real_env_file(monkeypatch: pytest.MonkeyPatch) -> None:
    """Tests must not pick up the developer's server/.env (real tokens, other provider)."""
    monkeypatch.setitem(Settings.model_config, "env_file", None)


@pytest.fixture
def settings() -> Settings:
    return Settings(
        vlm_base_url="http://vlm.invalid/v1",
        api_key=API_KEY,
        allowed_origins=["chrome-extension://abcdefghijklmnop"],
    )


@pytest.fixture
def make_client(settings: Settings) -> Callable[[FakeVlm], TestClient]:
    def make(vlm: FakeVlm) -> TestClient:
        return TestClient(create_app(settings, vlm))

    return make
