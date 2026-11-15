"""Manual smoke test against a live VLM: `uv run python -m app.smoke <step_request.json>`."""

import asyncio
import sys
from pathlib import Path

from pydantic import SecretStr

from .schemas import StepRequest
from .settings import Settings
from .validate import validate_action
from .vlm import OpenAICompatVlm


async def main(req: StepRequest) -> None:
    settings = Settings(api_key=SecretStr("unused-for-smoke"))  # type: ignore[call-arg]
    resp = validate_action(await OpenAICompatVlm(settings).next_action(req), req)
    print(resp.model_dump_json(exclude_none=True, indent=2))


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("usage: python -m app.smoke <step_request.json>")
    asyncio.run(main(StepRequest.model_validate_json(Path(sys.argv[1]).read_text(encoding="utf-8"))))
