# `contracts/`

Single source of truth for all API and event contracts (`ADR-002`, `ADR-020`).

- **`openapi/`** — Versioned OpenAPI 3.1.0 specifications for public (`/api/v1`) and internal (`/internal/v1`) REST APIs.
- **`asyncapi/`** — Versioned AsyncAPI 3.x specifications for NATS JetStream subjects and webhook payloads.
- **`json-schema/`** — Shared JSON Schema (Draft 2020-12) definitions reused across OpenAPI and AsyncAPI contracts.

Generated TypeScript and Python models/clients must never be hand-edited.
