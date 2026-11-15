# VeilSight

On-device visual perception for a lightweight, privacy-preserving browser agent.

The extension sees the page locally (DOM + small ONNX vision models), finds and redacts PII
on the device, and sends only the anonymized view to an open-weights VLM. The server returns
one UI action. The extension executes it and re-inserts real values locally.

See `CLAUDE.md` for layout and commands and `docs/superpowers/` for the design and plan.
