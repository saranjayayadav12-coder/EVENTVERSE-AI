# `contracts/openapi/`

Foundational **OpenAPI 3.1.0** specification for EVENTVERSE AI HTTP APIs (`ADR-002`, `ADR-020`).

- **Base Spec:** [`openapi.json`](file:///c:/EVENTVERSE-AI/contracts/openapi/openapi.json) (`paths` intentionally empty until module endpoints are approved).
- **JSON Schema Dialect:** Draft 2020-12 (`https://json-schema.org/draft/2020-12/schema`). Fastify must use **`Ajv2020`** (`ajv/dist/2020` + `ajv-formats`) for runtime parity.

## Conventions

- **Versioning:** Explicit URI major prefixes: `/api/v1/...` (public) and `/internal/v1/...` (service-to-service, never exposed on public ingress). Breaking changes require a new major version with `Deprecation` / `Sunset` headers.
- **Naming:** Plural `kebab-case` resource nouns (`/event-editions`, `/shift-assignments`), HTTP verbs for actions, `snake_case` JSON properties.
- **Errors:** All `4xx`/`5xx` responses use **RFC 9457** `application/problem+json` referencing `ProblemDetails` (`../json-schema/common/problem-details.schema.json`). Never leak stack traces, SQL, or secrets.
- **Pagination:** Cursor-based via `CursorQueryParam`, `LimitQueryParam` (`1–100`, default `25`), and `CursorPageMeta`.
- **Authentication:** Default-deny `oidcBearerAuth` (OIDC JWT verified through `MOD-01` Identity Adapter). Any intentionally public endpoint must explicitly set `"security": []` and undergo security review.
- **Request Validation:** Every endpoint must validate path, query, header, and body schemas strictly (`additionalProperties: false` on request DTOs) and support `Idempotency-Key` on retry-sensitive mutations.
