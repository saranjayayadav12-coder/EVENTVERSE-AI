# `tests/`

Cross-service and system-level verification suites (`ENGINEERING_STANDARDS.md` Section 10).

- **`integration/`** — Multi-component and real backing-service tests (PostgreSQL + RLS/PostGIS/pgvector, Redis, NATS JetStream) including negative multi-tenant isolation tests.
- **`e2e/`** — End-to-end browser/user-journey tests (Playwright).
- **`performance/`** — Load, spike, and WebSocket fan-out tests (`k6`).
- **`security/`** — AuthZ/RBAC matrix, prompt-injection red-team, and security regression suites.

Unit tests stay colocated with their owning service or package.
