# `contracts/` — Contract Governance & Foundation

Single source of truth for all HTTP APIs, asynchronous domain events, and shared schemas across **EVENTVERSE AI** (`ADR-002`, `ADR-020`).

---

## 1. Purpose of the Contract Layer

EVENTVERSE AI uses a polyglot backend (**TypeScript `core-ts`** + **Python `compute-py`**) and a **React/TS PWA (`apps/web-pwa`)**. All service boundaries are defined **contract-first** here before implementation to eliminate schema drift, enable parallel development, and preserve strict security and multi-tenant invariants.

---

## 2. Directory Responsibilities

| Directory | Specification | Responsibility |
|---|---|---|
| [`openapi/`](file:///c:/EVENTVERSE-AI/contracts/openapi/README.md) | **OpenAPI 3.1.0** | Public (`/api/v1`) and internal (`/internal/v1`) REST API contracts, auth schemes, errors, and pagination. |
| [`asyncapi/`](file:///c:/EVENTVERSE-AI/contracts/asyncapi/README.md) | **AsyncAPI 3.0.0** | **NATS JetStream** subjects, event headers, delivery semantics, and webhook payloads (`ADR-005`). |
| [`json-schema/`](file:///c:/EVENTVERSE-AI/contracts/json-schema/README.md) | **JSON Schema Draft 2020-12** | Reusable primitive, envelope, error, and pagination schemas referenced by both OpenAPI and AsyncAPI. |

---

## 3. Contract Ownership

- Each domain endpoint or event schema is owned by its corresponding module (`MOD-01`–`MOD-13`).
- Shared foundational schemas (`json-schema/common/`) are owned jointly by platform architecture and require explicit review on change.
- Changes affecting security, tenant context, or cross-service boundaries (`core-ts` ↔ `compute-py`) require sign-off from both sides of the boundary.

---

## 4. Backward Compatibility & Breaking-Change Policy

- **Allowed within a major version (`v1`):** Adding optional fields, adding new endpoints/events, relaxing constraints, improving descriptions/examples.
- **Breaking changes (require `v2`):** Removing/renaming fields or endpoints, tightening validation constraints, changing field types or semantics, making optional fields required, changing enum meanings.
- **Deprecation:** Deprecated HTTP endpoints/fields must emit `Deprecation` and `Sunset` headers and remain active for an agreed transition window. Deprecated event subjects dual-publish `v1` and `v2` until all consumers migrate.

---

## 5. Contract Review Process

1. Propose contract edits in a focused PR **before** changing service implementation code.
2. Reviewers verify naming conventions, tenant isolation (`TenantId`), error responses (`ProblemDetails`), idempotency, and security declarations.
3. Run automated contract validation and breaking-change checks once CI validators are installed (`Spectral`, `oasdiff`).

---

## 6. Validation Expectations

- All contract JSON files must parse cleanly and match their declared specification versions (`OpenAPI 3.1.0`, `AsyncAPI 3.0.0`, `JSON Schema Draft 2020-12`).
- Every `$ref` must resolve cleanly to an existing schema/definition.
- In runtime services, **Fastify** must use **`Ajv2020`** (`ajv/dist/2020` + `ajv-formats`) for Draft 2020-12 parity; **Python** uses **Pydantic v2**.
- When CI tooling is added in the next milestone: **Spectral** (lint), **`oasdiff`** (breaking changes), and `git diff --exit-code` after regeneration.

---

## 7. Type Generation Strategy (`ADR-020`)

- **TypeScript (`core-ts`, `web-pwa`):** `openapi-typescript` (+ `openapi-fetch` typed client) for HTTP APIs; `json-schema-to-typescript` for shared JSON Schema / event payloads.
- **Python (`compute-py`):** `datamodel-code-generator` generating **Pydantic v2** models directly from OpenAPI 3.1 and JSON Schema / AsyncAPI payloads.
- **Rule:** Generated files must never be hand-edited. Regenerate strictly from `contracts/`.

---

## 8. Relationship with TypeScript & Python Services

- **`core-ts`** implements public `/api/v1` and core internal `/internal/v1` routes, publishes domain events via transactional outbox to NATS JetStream, and owns database migrations.
- **`compute-py`** calls `core-ts` `/internal/v1` APIs using scoped auth + propagated `traceparent`, `x-correlation-id`, and `x-tenant-id`, and consumes/publishes NATS JetStream events using the canonical `EventEnvelope`.
- **`apps/web-pwa`** consumes only public `/api/v1` routes and authorised real-time streams.
