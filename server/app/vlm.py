import re
from typing import Any, Protocol

import httpx2
import openai
from pydantic import ValidationError

from .prompt import build_messages
from .schemas import StepRequest, StepResponse
from .settings import Settings

MAX_TOKENS = 256
FENCE = re.compile(r"^```(?:json)?\s*(.*?)\s*```$", re.DOTALL)


class VlmError(Exception):
    """The model call failed or returned something unusable."""


class Vlm(Protocol):
    async def next_action(self, req: StepRequest) -> StepResponse: ...


def _response_schema() -> dict[str, Any]:
    return StepResponse.model_json_schema()


class OpenAICompatVlm:
    """Any OpenAI-compatible server: vLLM in production, Ollama/llama.cpp for laptop dev."""

    def __init__(self, settings: Settings, http_client: httpx2.AsyncClient | None = None) -> None:
        if settings.vlm_base_url is None:
            raise ValueError("vlm_base_url is required for the OpenAI-compatible provider")
        self.model = settings.vlm_model
        self.client = openai.AsyncOpenAI(
            base_url=str(settings.vlm_base_url),
            api_key=settings.vlm_api_key.get_secret_value(),
            timeout=settings.vlm_timeout_s,
            max_retries=0,  # the endpoint owns the single retry
            http_client=http_client,
        )
        self.schema = _response_schema()

    async def next_action(self, req: StepRequest) -> StepResponse:
        try:
            resp = await self.client.chat.completions.create(
                model=self.model,
                messages=build_messages(req),
                temperature=0.0,
                max_tokens=MAX_TOKENS,
                response_format={
                    "type": "json_schema",
                    "json_schema": {"name": "step_response", "schema": self.schema, "strict": True},
                },
            )
        except openai.OpenAIError as e:
            raise VlmError(f"vlm call failed: {type(e).__name__}") from e
        content = resp.choices[0].message.content if resp.choices else None
        if not content:
            raise VlmError("empty completion")
        m = FENCE.match(content.strip())
        try:
            return StepResponse.model_validate_json(m.group(1) if m else content)
        except ValidationError as e:
            raise VlmError("completion is not a valid StepResponse") from e
