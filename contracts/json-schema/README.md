# `contracts/json-schema/`

Canonical **JSON Schema Draft 2020-12** definitions reused across both `contracts/openapi/` and `contracts/asyncapi/`.

## Conventions

- **Dialect:** Every schema must declare `"$schema": "https://json-schema.org/draft/2020-12/schema"`.
- **Naming:** `<domain>/<name>.schema.json` (kebab-case).
- **Versioning:** Explicit major version embedded in `$id` (e.g., `.../common/v1/primitives.schema.json`). Breaking changes require a new major version (`v2`).
- **Reusable Definitions:** Place shared scalars and small structural types under `$defs` and reference them via `$ref`.
- **Required vs. Optional:** Declare every guaranteed property in `required`; allow `null` explicitly via Draft 2020-12 unions (`["string", "null"]`) when meaningful.
- **Additional Properties:** Default to `"additionalProperties": false` on owned DTOs and envelopes to reject unexpected/unvalidated fields (note: consumers still ignore unknown additive fields during version rollouts).
- **Tenant Context:** Any tenant-scoped event or DTO must reference `TenantId` from `common/primitives.schema.json`.
- **Compatibility:** Within a major version, only additive optional fields and widened descriptions are allowed.

## Foundational Schemas Included (`common/`)

- [`primitives.schema.json`](file:///c:/EVENTVERSE-AI/contracts/json-schema/common/primitives.schema.json) — `Uuid`, `TenantId`, `EventEditionId`, `CorrelationId`, `Traceparent`, `IsoDateTimeUtc`, `IanaTimezone`, `ActorType`, `Actor`.
- [`problem-details.schema.json`](file:///c:/EVENTVERSE-AI/contracts/json-schema/common/problem-details.schema.json) — RFC 9457 HTTP error payload.
- [`pagination.schema.json`](file:///c:/EVENTVERSE-AI/contracts/json-schema/common/pagination.schema.json) — Cursor pagination metadata.
- [`event-envelope.schema.json`](file:///c:/EVENTVERSE-AI/contracts/json-schema/common/event-envelope.schema.json) — Canonical NATS JetStream domain event envelope.

Business entity schemas will be added here only after their domain requirements and module specs are approved.
