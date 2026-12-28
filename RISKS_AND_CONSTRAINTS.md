# Risks, Constraints & Mitigations — EVENTVERSE AI

**Version:** 0.2.0-finalised-baseline
**Last Updated:** 2026-12-28
**Status:** Living Risk Register (Finalised Baseline)

> [!WARNING]
> EVENTVERSE AI spans **life-safety adjacent operations** (crowd monitoring, emergency alerts), **sensitive multi-tenant data**, and **probabilistic AI systems**. Risks marked **Critical** or **High** must have verified mitigations *before* live-event production use.

---

## 1. Technical Risks

| ID | Risk | Likelihood | Impact | Mitigation Strategy |
|---|---|---|---|---|
| `RSK-T01` | **Premature architectural complexity** slows delivery before product validation. | High | High | Enforce Modular Monolith first (`ADR-001`), consolidate on PostgreSQL extensions (`ADR-004`), phase 3D twin and full multi-agent autonomy after core OS works. |
| `RSK-T02` | **Inconsistent state across modules** (dual-write bugs between DB and event bus). | Medium | High | Mandatory Transactional Outbox pattern, idempotent consumers, reconciliation jobs, and DLQ alerting. |
| `RSK-T03` | **Solver timeouts or infeasible schedules** on very large events (500+ sessions, complex dependencies). | Medium | Medium | Asynchronous solver jobs with anytime-best-solution return, constraint decomposition, infeasibility conflict explainer, manual override UI. |
| `RSK-T04` | **Poor venue connectivity / network dropouts** break field staff or attendee apps live. | High | High | Offline-cached schedules/maps (Service Worker / local DB), queued action replay with idempotency keys, lightweight payloads for alerts. |
| `RSK-T05` | **Dirty or incompatible venue CAD/map imports** delay Digital Twin onboarding. | Medium | Medium | Standardise on GeoJSON/SVG/image underlay first with assisted calibration tools; validate geometry before publish. |
| `RSK-T06` | **Modular monolith erosion** ("big ball of mud") over time. | Medium | Medium | Enforce module import boundaries and forbid cross-module SQL in CI lint/architecture tests. |
| `RSK-T07` | **Polyglot contract drift** between TypeScript Core and Python AI/optimisation services. | Medium | Medium | Shared `/contracts` OpenAPI 3.1 & AsyncAPI schemas with CI-enforced code generation and contract tests (`ADR-002`). |
| `RSK-T08` | **PWA platform limitations on iOS/Android** (background geofencing, deep NFC/BLE, background push reliability). | Medium | Medium | Scope Phase 1–2 field workflows to QR/foreground check-in and web push + SMS fallback; maintain clean API boundary for future native apps (`ADR-009`). |

---

## 2. Security & Privacy Risks

| ID | Risk | Likelihood | Impact | Mitigation Strategy |
|---|---|---|---|---|
| `RSK-S01` | **Cross-tenant data leakage** (relational, vector RAG, cache, object store, or WebSocket). | Low | **Critical** | Defence-in-depth: PostgreSQL RLS (`ADR-003`), tenant-prefixed keys/paths, mandatory tenant filter in `pgvector` queries, automated cross-tenant negative test suite in CI. |
| `RSK-S02` | **Prompt injection & confused-deputy AI attacks** via attendee Q&A, speaker bios, or uploaded docs. | High | **Critical** | Strict data/instruction separation, tool execution broker inherits *only* caller's RBAC/ABAC scope, zero autonomous execution of high-risk actions, red-team evals before release. |
| `RSK-S03` | **Unauthorised emergency broadcast / alert spoofing** causing panic or disruption. | Low | **Critical** | MFA + dedicated `Emergency Override` permission, optional dual-person confirmation, immutable audit trail, strict rate/anomaly alerts. |
| `RSK-S04` | **Privacy & regulatory violations** from crowd sensing, student/minor data, or staff location tracking (**India DPDP Act**, GDPR, etc.). | Medium | **Critical** | Privacy-by-design: anonymised/aggregated counts only; biometric/facial recognition disabled by default; granular consent & Data Principal rights workflows; verifiable parental consent hooks for under-18 university/event participants; staff location scoped strictly to consented duty hours. |
| `RSK-S05` | **Supply-chain & third-party integration compromise** (malicious webhook, leaked API key). | Medium | High | Short-lived tokens, KMS secret rotation, HMAC-signed webhooks, scoped connector credentials, SAST/SCA/container scanning in CI. |

---

## 3. Scalability & Reliability Risks

| ID | Risk | Likelihood | Impact | Mitigation Strategy |
|---|---|---|---|---|
| `RSK-C01` | **Thundering herd traffic spikes** (ticket drop, keynote end, emergency alert click-through). | High | High | CDN/edge caching for read-heavy agendas, horizontal autoscaling on gateway/realtime plane, jittered retry backoff, circuit breakers, load testing prior to major events. |
| `RSK-C02` | **Telemetry ingestion overload** starving core transactional APIs. | Medium | High | Isolate Streaming Plane (`MOD-07`) via **NATS JetStream** and time-partitioned tables from Core Platform workload; backpressure buffering; evaluate TimescaleDB/dedicated TSDB when Phase 3 benchmarks trigger it (`ADR-004`). |
| `RSK-C03` | **Database connection exhaustion & hot partitions** during concurrent large events. | Medium | High | Connection pooling (PgBouncer), composite partitioning by `(tenant_id, event_id)` / time, read replicas for analytics/dashboards. |
| `RSK-C04` | **Alert fatigue** during live crowd spikes causing operators to miss real emergencies. | High | High | Hysteresis windows, alert deduplication/grouping, clear severity tiers (`Advisory` / `Warning` / `Critical`), playbook-backed actionability. |

---

## 4. AI Reliability & Governance Risks

| ID | Risk | Likelihood | Impact | Mitigation Strategy |
|---|---|---|---|---|
| `RSK-A01` | **Hallucinated schedules, capacities, or safety advice** presented as fact. | High | **Critical** | Never use LLMs for deterministic math/scheduling (`ADR-007`); ground responses in scoped RAG with inline source citations; schema-validate all outputs; human-in-the-loop approvals. |
| `RSK-A02` | **Runaway multi-agent loops or uncontrolled LLM token costs.** | Medium | High | Hard step limits, per-run timeout, tenant-level daily/monthly token & cost budgets, automatic model downgrade to lighter models for routine tasks. |
| `RSK-A03` | **Model provider outage, deprecation, or silent quality drift.** | Medium | Medium | Provider-agnostic Model Gateway with automatic failover, pinned model versions, continuous golden evaluation harness; core safety & comms operate 100% deterministically without AI. |
| `RSK-A04` | **Over-reliance on AI during high-stress emergencies.** | Medium | **Critical** | Clear UX attribution ("AI Recommendation — Verify Before Action"), prominent manual SOP overrides, regular operator tabletop drills. |
| `RSK-A05` | **Data leakage to third-party LLM training pipelines.** | Low | **Critical** | Enterprise zero-data-retention (ZDR) API contracts only; option to route sovereign/government tenants to VPC-hosted/private models. |

---

## 5. External Service Dependencies

| Dependency | Failure Mode | Blast Radius | Fallback / Mitigation |
|---|---|---|---|
| **LLM / Embedding Providers** | Rate limits, latency spikes, outage | `MOD-04`, `MOD-09`, `MOD-03` semantic search | Multi-provider failover, response caching, deterministic keyword search & manual planning fallback. |
| **SMS / Push / Email Providers** | Regional outage, carrier filtering, quota limits | `MOD-11` outbound comms | Multi-provider routing, automatic channel fallback (Push → SMS → Email → In-app), delivery telemetry. |
| **Ticketing / Payment Platforms** | Webhook delays, schema changes, downtime | `MOD-02` registration sync | Idempotent retry queue, manual CSV import fallback, scheduled reconciliation jobs. |
| **Venue IoT / Sensor Feeds** | Stale data, disconnected gateway, bad calibration | `MOD-07` crowd intelligence | Freshness/heartbeat watchdog marking stale zones clearly (`UNKNOWN`, never silently `0`), manual headcount entry fallback. |
| **Cloud Provider / Region** | Availability zone or regional disruption | Platform-wide (single-region phase) | Multi-AZ HA in Phase 1–3; multi-region failover & pinned sovereignty for Enterprise/Gov in Phase 5. |
| **Managed OIDC Auth Provider** | Outage, pricing spike on large student MAUs, vendor lock-in | User login (`MOD-01`) | Internal Identity Adapter (`ADR-010`), cached valid session continuation within TTL, break-glass audited admin recovery, documented Keycloak migration path. |

---

## 6. Key Constraints & Assumptions

1. **Legal / Liability Constraint:** EVENTVERSE AI is a **decision-support and coordination platform**, not a certified replacement for municipal emergency services or licensed crowd-safety engineers. Terms of service and product guardrails must reflect human accountability.
2. **Budget & Team Constraint `[ASSUMPTION]`:** Early phases assume a lean core team, which strongly favours open-source, low-ops infrastructure choices (`PostgreSQL`, `NATS`, `OR-Tools`, `MapLibre`) over heavy enterprise sprawl.
3. **Hardware Constraint:** The platform consumes sensor/telemetry feeds via APIs/MQTT; it does **not** assume ownership or maintenance of physical venue hardware.
4. **Regulatory Variance:** Rules governing crowd monitoring, noise curfews, accessibility, data residency, and ESG reporting differ sharply across jurisdictions; compliance rules must be **configurable data**, not hard-coded logic.
5. **Sustainability Data Accuracy:** Early carbon/ESG outputs will rely on **estimated activity factors** (clearly tagged with uncertainty/source attribution) until direct utility/vendor meter feeds are integrated.
