from typing import Protocol

from .schemas import StepRequest, StepResponse


class VlmError(Exception):
    """The model call failed or returned something unusable."""


class Vlm(Protocol):
    async def next_action(self, req: StepRequest) -> StepResponse: ...
