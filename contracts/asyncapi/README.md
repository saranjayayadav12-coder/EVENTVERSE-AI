# `contracts/asyncapi/`

Foundational **AsyncAPI 3.0.0** specification aligned with **NATS JetStream** (`ADR-005`, `ADR-020`).

- **Base Spec:** [`asyncapi.json`](file:///c:/EVENTVERSE-AI/contracts/asyncapi/asyncapi.json) (`servers`, `channels`, and `operations` are intentionally empty until messaging infrastructure is provisioned and domain events are approved).

## Conventions

- **Event / Subject Naming:** `eventverse.<domain>.<entity>.<action>.v<major>`
  *(Example format only: `eventverse.domain.entity.created.v1`)*
- **Versioning:** Major version suffix in every subject/type. Additive optional fields stay on `v1`; breaking changes publish to `v2` during a documented transition window.
- **Standard Envelope:** All payloads must wrap domain data inside [`EventEnvelope`](file:///c:/EVENTVERSE-AI/contracts/json-schema/common/event-envelope.schema.json).
- **Correlation & Traceability:** Propagate `correlation_id` and W3C `traceparent` in both headers (`EventverseStandardHeaders`) and envelope.
- **Tenant Context:** Every event **must** carry a non-null `tenant_id` (and `event_edition_id` when event-scoped). Consumers must enforce tenant boundaries when persisting or fanning out.
- **Validation:** Validate outbound events before publish (via transactional outbox) and inbound events on consumption against JSON Schema Draft 2020-12.
- **Retry & Idempotency:** NATS JetStream provides at-least-once delivery. Consumers **must** be idempotent using `event_id` deduplication, apply bounded exponential backoff retries, and route poison messages to a dead-letter subject for inspection.
