"""Pydantic mirror of shared/step.schema.json. tests/test_schemas.py enforces parity."""

from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field

PiiType = Literal[
    "PERSON",
    "EMAIL",
    "PHONE",
    "AADHAAR",
    "PAN",
    "CARD",
    "CVV",
    "CARD_EXPIRY",
    "IFSC",
    "UPI",
    "BANK_ACCOUNT",
    "IP",
    "DOB",
    "ADDRESS",
    "PINCODE",
    "PASSWORD",
    "OTP",
    "FACE",
    "OTHER",
]
VaultKey = Literal[
    "VAULT.NAME",
    "VAULT.EMAIL",
    "VAULT.PHONE",
    "VAULT.DOB",
    "VAULT.ADDRESS",
    "VAULT.PINCODE",
    "VAULT.PAN",
    "VAULT.AADHAAR",
]
ActionType = Literal["click", "type", "select", "scroll", "navigate", "wait", "done", "ask_user"]
BBox = Annotated[list[Annotated[float, Field(ge=0)]], Field(min_length=4, max_length=4)]
ElementId = Annotated[str, Field(pattern=r"^e[0-9]{1,5}$")]


class _Strict(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Action(_Strict):
    type: ActionType
    element_id: ElementId | None = None
    text: Annotated[str, Field(max_length=1000)] | None = None
    direction: Literal["up", "down"] | None = None
    url: Annotated[str, Field(max_length=2048)] | None = None
    message: Annotated[str, Field(max_length=500)] | None = None


class HistoryEntry(_Strict):
    action: Action
    result: Annotated[str, Field(max_length=300)]


class Page(_Strict):
    url_origin: Annotated[str, Field(pattern=r"^https?://[^/?#\s]+$", max_length=300)]
    title: Annotated[str, Field(max_length=300)]
    viewport: Annotated[list[Annotated[int, Field(ge=1)]], Field(min_length=2, max_length=2)]


class ElementOut(_Strict):
    id: ElementId
    role: Annotated[str, Field(max_length=40)]
    label: Annotated[str, Field(max_length=200)]
    text: Annotated[str, Field(max_length=500)]
    bbox: BBox
    sensitive: bool
    editable: bool


class Redaction(_Strict):
    token: Annotated[str, Field(pattern=r"^([A-Z_]+_[0-9]{1,4}|VAULT\.[A-Z]+)$")]
    type: PiiType
    bbox: BBox
    source: Literal["dom", "ocr", "face"]


class StepRequest(_Strict):
    session_id: Annotated[str, Field(pattern=r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$")]
    goal: Annotated[str, Field(min_length=1, max_length=2000)]
    step: Annotated[int, Field(ge=0, le=25)]
    history: Annotated[list[HistoryEntry], Field(max_length=25)]
    page: Page
    elements: Annotated[list[ElementOut], Field(max_length=400)]
    redactions: Annotated[list[Redaction], Field(max_length=500)]
    vault_keys: Annotated[list[VaultKey], Field(max_length=8)]
    screenshot_jpeg_b64: Annotated[str, Field(min_length=4, max_length=6_000_000)]


class StepResponse(_Strict):
    action: Action
    reasoning: Annotated[str, Field(max_length=500)] | None = None
    confidence: Annotated[float, Field(ge=0, le=1)] | None = None
