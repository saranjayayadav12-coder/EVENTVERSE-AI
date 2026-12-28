# `services/compute-py`

Python 3.12+ compute plane for **EVENTVERSE AI** (`ADR-001`, `ADR-002`, `ADR-007`).

## Planned Module Ownership
- **`MOD-03`** — Event Intelligence Engine & Scoped RAG
- **`MOD-05`** — Intelligent Scheduling & Resource Optimisation (Google OR-Tools)
- **`MOD-08`** — Interactive Event Digital Twin Simulation
- **`MOD-09`** — Multi-Agent AI Orchestration & Model Gateway

*(No business logic, API endpoints, ML frameworks, or LLM SDKs are installed in this baseline.)*

## Local Commands (via `uv`)

```powershell
# Sync environment from locked uv.lock
uv sync --locked --directory services/compute-py

# Lint, format check, strict type check, and tests
uv run --directory services/compute-py ruff check .
uv run --directory services/compute-py ruff format --check .
uv run --directory services/compute-py mypy .
uv run --directory services/compute-py pytest
```
