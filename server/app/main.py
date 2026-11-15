import logging
import secrets
import time
import uuid
from typing import Any

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import ValidationError
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from .schemas import Action, StepRequest, StepResponse
from .settings import Settings
from .validate import ActionInvalid, validate_action
from .vlm import Vlm, VlmError

log = logging.getLogger("veilsight")

EXTENSION_ORIGIN = r"^(chrome-extension://[a-p]{32}|moz-extension://[0-9a-f-]{36})$"

ASK_USER = StepResponse(
    action=Action(type="ask_user", message="I could not decide a safe next step. Please tell me what to do next."),
    reasoning="planner fallback",
    confidence=0.0,
)


class _TooLarge(Exception):
    pass


class BodyLimit:
    """Reject bodies over `limit` bytes, by Content-Length up front and by counting streamed chunks."""

    def __init__(self, app: ASGIApp, limit: int) -> None:
        self.app = app
        self.limit = limit

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return
        length = dict(scope.get("headers", [])).get(b"content-length")
        if length is not None and (not length.isdigit() or int(length) > self.limit):
            await JSONResponse({"detail": "request body too large"}, status_code=413)(scope, receive, send)
            return
        seen = 0

        async def limited() -> Message:
            nonlocal seen
            msg = await receive()
            if msg["type"] == "http.request":
                seen += len(msg.get("body", b""))
                if seen > self.limit:
                    raise _TooLarge
            return msg

        try:
            await self.app(scope, limited, send)
        except _TooLarge:
            await JSONResponse({"detail": "request body too large"}, status_code=413)(scope, receive, send)


def _authorized(request: Request, key: str) -> bool:
    header = request.headers.get("authorization", "")
    scheme, _, token = header.partition(" ")
    return scheme.lower() == "bearer" and secrets.compare_digest(token.encode(), key.encode())


async def _plan(vlm: Vlm, req: StepRequest) -> StepResponse:
    """One model call plus one retry; anything unsafe or failing twice becomes ask_user."""
    for attempt in (1, 2):
        try:
            return validate_action(await vlm.next_action(req), req)
        except (VlmError, ActionInvalid) as e:
            log.warning("planner attempt %d rejected: %s", attempt, type(e).__name__)
    return ASK_USER


def create_app(settings: Settings, vlm: Vlm) -> FastAPI:
    app = FastAPI(title="VeilSight planner", version="0.1.0", docs_url=None, redoc_url=None, openapi_url=None)
    app.add_middleware(
        CORSMiddleware,
        # Only browser-extension pages may call the planner (any extension id; the bearer key still applies).
        allow_origin_regex=EXTENSION_ORIGIN,
        allow_methods=["GET", "POST"],
        allow_headers=["authorization", "content-type"],
    )
    app.add_middleware(BodyLimit, limit=settings.max_body_bytes)
    key = settings.api_key.get_secret_value()

    @app.get("/healthz")
    async def healthz() -> dict[str, str]:
        return {"status": "ok"}

    @app.post("/v1/step", response_model=None)
    async def step(request: Request) -> Any:
        if not _authorized(request, key):
            return JSONResponse({"detail": "unauthorized"}, status_code=401)
        rid = uuid.uuid4().hex[:12]
        started = time.perf_counter()
        try:
            req = StepRequest.model_validate_json(await request.body())
        except ValidationError as e:
            # Report locations and messages only: never echo request content back.
            errors = [
                {"loc": list(err["loc"]), "msg": err["msg"]} for err in e.errors(include_input=False, include_url=False)
            ]
            return JSONResponse({"detail": errors}, status_code=422)
        resp = await _plan(vlm, req)
        log.info(
            "step rid=%s step=%d elements=%d action=%s ms=%.0f",
            rid,
            req.step,
            len(req.elements),
            resp.action.type,
            (time.perf_counter() - started) * 1000,
        )
        return JSONResponse(resp.model_dump(mode="json", exclude_none=True))

    return app


def build_vlm(settings: Settings) -> Vlm:
    """The planner backend selected by VEILSIGHT_VLM_PROVIDER."""
    if settings.vlm_provider == "clef":
        from .clef import ClefVlm

        return ClefVlm(settings)
    from .vlm import OpenAICompatVlm

    return OpenAICompatVlm(settings)


def create_default_app() -> FastAPI:
    """Production entrypoint: `uvicorn --factory app.main:create_default_app`. Config from VEILSIGHT_* env."""
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
    settings = Settings()  # type: ignore[call-arg]  # required fields come from the environment
    return create_app(settings, build_vlm(settings))
