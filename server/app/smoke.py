"""Manual smoke test of the configured planner (server/.env).

    uv run python -m app.smoke <step_request.json> [--image <redacted.jpg>]

`--image` replaces the request's screenshot (the shared fixtures carry a stub JPEG that vision models reject).
"""

import asyncio
import base64
import sys
from pathlib import Path

from pydantic import SecretStr

from .main import build_vlm
from .schemas import StepRequest
from .settings import Settings
from .validate import validate_action


async def main(req: StepRequest) -> None:
    settings = Settings(api_key=SecretStr("unused-for-smoke"))
    resp = validate_action(await build_vlm(settings).next_action(req), req)
    print(resp.model_dump_json(exclude_none=True, indent=2))


if __name__ == "__main__":
    args = sys.argv[1:]
    if len(args) not in (1, 3) or (len(args) == 3 and args[1] != "--image"):
        sys.exit("usage: python -m app.smoke <step_request.json> [--image <redacted.jpg>]")
    request = StepRequest.model_validate_json(Path(args[0]).read_text(encoding="utf-8"))
    if len(args) == 3:
        jpeg = base64.b64encode(Path(args[2]).read_bytes()).decode()
        request = request.model_copy(update={"screenshot_jpeg_b64": jpeg})
    asyncio.run(main(request))
