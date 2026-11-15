import json

import pytest
from jsonschema import Draft202012Validator
from pydantic import ValidationError

from app.schemas import StepRequest, StepResponse

from .conftest import FIXTURES

SCHEMA = json.loads((FIXTURES.parent / "step.schema.json").read_text(encoding="utf-8"))


def _model(name: str) -> type[StepRequest] | type[StepResponse]:
    return StepResponse if "response" in name else StepRequest


def _def_validator(name: str) -> Draft202012Validator:
    # Root the def so its "#/$defs/..." refs resolve.
    return Draft202012Validator({**SCHEMA["$defs"][name], "$defs": SCHEMA["$defs"]})


@pytest.mark.parametrize("path", sorted((FIXTURES / "valid").glob("*.json")), ids=lambda p: p.name)
def test_valid_fixtures_parse_and_round_trip_against_shared_schema(path) -> None:  # type: ignore[no-untyped-def]
    model = _model(path.name).model_validate_json(path.read_text(encoding="utf-8"))
    dumped = model.model_dump(mode="json", exclude_none=True)
    _def_validator("StepResponse" if "response" in path.name else "StepRequest").validate(dumped)


@pytest.mark.parametrize("path", sorted((FIXTURES / "invalid").glob("*.json")), ids=lambda p: p.name)
def test_invalid_fixtures_are_rejected(path) -> None:  # type: ignore[no-untyped-def]
    with pytest.raises(ValidationError):
        _model(path.name).model_validate_json(path.read_text(encoding="utf-8"))
