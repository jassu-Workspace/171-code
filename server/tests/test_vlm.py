import asyncio
import json
from typing import Any

import httpx2
import pytest

from app.schemas import StepRequest
from app.settings import Settings
from app.vlm import OpenAICompatVlm, VlmError

from .conftest import load


def completion(content: str | None) -> dict[str, Any]:
    return {
        "id": "c1",
        "object": "chat.completion",
        "created": 0,
        "model": "m",
        "choices": [{"index": 0, "finish_reason": "stop", "message": {"role": "assistant", "content": content}}],
    }


def vlm_with(settings: Settings, content: str | None, seen: list[dict[str, Any]]) -> OpenAICompatVlm:
    def handler(request: httpx2.Request) -> httpx2.Response:
        seen.append(json.loads(request.content))
        return httpx2.Response(200, json=completion(content))

    return OpenAICompatVlm(settings, http_client=httpx2.AsyncClient(transport=httpx2.MockTransport(handler)))


@pytest.fixture
def req() -> StepRequest:
    return StepRequest.model_validate(load("valid/step_request_full.json"))


async def _run(v: OpenAICompatVlm, r: StepRequest):  # type: ignore[no-untyped-def]
    return await v.next_action(r)


def test_request_uses_strict_json_schema_and_zero_temperature(settings: Settings, req: StepRequest) -> None:

    seen: list[dict[str, Any]] = []
    out = asyncio.run(_run(vlm_with(settings, '{"action":{"type":"click","element_id":"e9"}}', seen), req))
    assert out.action.element_id == "e9"
    body = seen[0]
    assert body["temperature"] == 0
    assert body["response_format"]["type"] == "json_schema"
    assert body["response_format"]["json_schema"]["strict"] is True
    assert body["model"] == settings.vlm_model


def test_code_fenced_json_is_accepted(settings: Settings, req: StepRequest) -> None:

    out = asyncio.run(_run(vlm_with(settings, '```json\n{"action":{"type":"done","message":"ok"}}\n```', []), req))
    assert out.action.type == "done"


@pytest.mark.parametrize("content", ["not json", '{"action":{"type":"hover"}}', None])
def test_malformed_content_raises_vlm_error(settings: Settings, req: StepRequest, content: str | None) -> None:

    with pytest.raises(VlmError):
        asyncio.run(_run(vlm_with(settings, content, []), req))


def test_http_error_raises_vlm_error(settings: Settings, req: StepRequest) -> None:

    v = OpenAICompatVlm(
        settings,
        http_client=httpx2.AsyncClient(transport=httpx2.MockTransport(lambda r: httpx2.Response(503, json={}))),
    )
    with pytest.raises(VlmError):
        asyncio.run(_run(v, req))
