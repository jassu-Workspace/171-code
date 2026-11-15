import re
from urllib.parse import urlsplit

from .schemas import StepRequest, StepResponse

TOKEN = re.compile(r"⟦([^⟧]*)⟧")
NEEDS_ELEMENT = {"click", "type", "select"}
LOCAL_HOSTS = {"localhost", "127.0.0.1", "[::1]"}


class ActionInvalid(Exception):
    """The model's action cannot be executed safely against this request."""


def _navigable(url: str) -> bool:
    parts = urlsplit(url)
    if parts.scheme == "https" and parts.netloc:
        return True
    host = (parts.hostname or "").lower()
    return parts.scheme == "http" and (host in LOCAL_HOSTS or host.endswith(".localhost"))


def validate_action(resp: StepResponse, req: StepRequest) -> StepResponse:
    a = resp.action
    ids = {e.id for e in req.elements}
    if a.type in NEEDS_ELEMENT:
        if a.element_id is None or a.element_id not in ids:
            raise ActionInvalid(f"unknown element {a.element_id!r}")
    if a.type == "type":
        if a.text is None:
            raise ActionInvalid("type action without text")
        known = {r.token for r in req.redactions} | set(req.vault_keys)
        for tok in TOKEN.findall(a.text):
            if tok not in known:
                raise ActionInvalid(f"token {tok!r} not present in request")
    if a.type == "navigate" and (a.url is None or not _navigable(a.url)):
        raise ActionInvalid("navigate requires an https URL")
    if a.type == "scroll" and a.direction is None:
        return resp.model_copy(update={"action": a.model_copy(update={"direction": "down"})})
    return resp
