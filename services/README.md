# `services/`

Backend runtime services separated by execution plane (`ADR-001`, `ADR-002`).

- **`core-ts/`** — TypeScript (Node.js LTS + Fastify) modular monolith for transactional business domains, auth/RBAC/RLS enforcement (`MOD-01`), canonical event domain (`MOD-02`), planning, workforce, participant APIs, sustainability admin, integration hub, and `node-pg-migrate` SQL migrations.
- **`compute-py/`** — Python 3.12+ (FastAPI + `uv`) services and workers for Event Intelligence/RAG (`MOD-03`), Google OR-Tools optimisation (`MOD-05`), Digital Twin simulation (`MOD-08`), and Multi-Agent AI Orchestration (`MOD-09`).

Cross-service communication must strictly follow generated contracts in `/contracts`.
