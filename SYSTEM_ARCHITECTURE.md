# System Architecture — EVENTVERSE AI

**Version:** 0.2.0-finalised-baseline
**Last Updated:** 2026-12-28
**Status:** Architecture Finalised (Pending Vendor/Detail Validation Before Phase 0)

> [!NOTE]
> This document defines the **logical and physical target architecture** for EVENTVERSE AI. It deliberately adopts a **Modular Monolith First → Selective Extraction** strategy (`ADR-001`) to avoid premature distributed-systems overhead while enforcing strict domain boundaries that allow independent scaling of compute-heavy and high-throughput workloads.

---

## 1. Architectural Style & Guiding Strategy

### Core Pattern: Modular Monolith + Dedicated Asynchronous Compute Planes
Running 15 microservices on day one introduces network failures, distributed transactions, schema drift, and operational drag before product-market fit is proven. Instead, EVENTVERSE AI is structured into **three clean runtime planes**:

1. **Core Platform Plane (Modular Monolith):** Houses transactional business domains (`MOD-01`, `MOD-02`, `MOD-04`, `MOD-06`, `MOD-10`, `MOD-12` admin/reporting) behind strict internal module boundaries, shared PostgreSQL cluster with logical schema ownership per module, and versioned REST/OpenAPI + WebSocket APIs.
2. **Real-Time & Streaming Plane (Event-Driven Edge):** Handles high-ingestion telemetry, crowd metrics aggregation, WebSocket/SSE fan-out, and priority notification dispatch (`MOD-07`, `MOD-11`). Deployed separately so traffic spikes during live events never starve transactional APIs.
3. **AI, Optimisation & Spatial Compute Plane (Isolated Workers):** Executes long-running or resource-intensive workloads: LLM/Multi-Agent Orchestration (`MOD-09`), deterministic constraint solvers (`MOD-05`), RAG/Intelligence pipelines (`MOD-03`), and Digital Twin simulation engines (`MOD-08`).

---

## 2. High-Level Architecture Diagram

```mermaid
flowchart TB
    subgraph Clients["Client Layer"]
        WEB_ORG["Organiser & Command Web App"]
        WEB_MOB["Participant Web / Mobile App"]
        STAFF_APP["Field Staff / Volunteer App"]
        EXT_CLIENT["Partner / External API Clients"]
    end

    subgraph Edge["Edge & Gateway Layer"]
        CDN["CDN / WAF / DDoS Protection"]
        GW["API Gateway & Auth Edge (OIDC/JWT, Rate Limit, Tenant Routing)"]
        RT_GW["Real-Time Gateway (WebSocket / SSE)"]
    end

    subgraph CorePlane["Core Platform Plane (Modular Monolith)"]
        M01["MOD-01: Identity, RBAC & Multi-Tenancy"]
        M02["MOD-02: Event Core Domain"]
        M04["MOD-04: AI Event Planning & WBS"]
        M06["MOD-06: Workforce & Volunteer Mgmt"]
        M10["MOD-10: Participant Experience"]
        M12["MOD-12: Sustainability & Analytics"]
    end

    subgraph StreamPlane["Real-Time & Streaming Plane"]
        BUS["Event Bus / Streaming Broker"]
        M07["MOD-07: Crowd Intelligence & Safety"]
        M11["MOD-11: Real-Time Comms & Dispatch"]
    end

    subgraph ComputePlane["AI, Optimisation & Compute Plane"]
        M03["MOD-03: Event Intelligence & RAG"]
        M05["MOD-05: Scheduling & Optimisation Solver"]
        M08["MOD-08: Digital Twin State & Simulation"]
        M09["MOD-09: Multi-Agent AI Orchestration"]
    end

    subgraph DataLayer["Data & Storage Layer"]
        PG[("PostgreSQL 16+ (PostGIS + pgvector)")]
        CACHE[("Redis (Cache / Coordination / Locks)")]
        OBJ[("Object Storage (CAD, Media, Exports)")]
        AUDIT[("Immutable Audit Store")]
    end

    subgraph External["External Integrations"]
        AUTH_IDP["Managed OIDC Auth Provider"]
        LLM["LLM / Embedding Providers"]
        NOTIF["Email / SMS / Push Providers"]
        TICKET["External Payment & Ticketing Gateways"]
        IOT["Venue Sensors / IoT / Weather Feeds"]
    end

    Clients --> CDN
    CDN --> GW
    CDN --> RT_GW
    GW --> CorePlane
    GW --> M08
    RT_GW <--> M11
    RT_GW <--> M07

    CorePlane <--> BUS
    StreamPlane <--> BUS
    ComputePlane <--> BUS

    CorePlane --> PG
    CorePlane --> CACHE
    CorePlane --> OBJ
    CorePlane --> AUDIT

    M07 --> PG
    M07 --> CACHE
    M03 --> PG
    M08 --> PG
    M08 --> OBJ

    M01 <--> AUTH_IDP
    M09 --> LLM
    M11 --> NOTIF
    M02 <--> TICKET
    M07 <--> IOT
```

---

## 3. Major System Modules & Responsibilities

| Module ID | Module Name | Runtime Plane | Primary Responsibility |
|---|---|---|---|
| `MOD-01` | **Identity, Access & Multi-Tenancy** | Core | Tenant lifecycle, OIDC/SAML SSO, RBAC/ABAC policy engine, API keys, quotas, immutable audit trail. |
| `MOD-02` | **Event Core Domain** | Core | Canonical event hierarchy, archetypes/templates, venues, editions, tracks, sessions, assets, registration sync. |
| `MOD-03` | **Event Intelligence Engine** | Compute | Knowledge graph/context store, scoped RAG index, historical benchmarking, operational KPI & anomaly computation. |
| `MOD-04` | **AI Event Planning & Management** | Core | Goal-driven event plans, WBS, budgets, risk registers, run-of-show drafts, approval workflows. |
| `MOD-05` | **Intelligent Scheduling & Optimisation** | Compute | Hard/soft constraint modelling, deterministic combinatorial solvers (CP-SAT/MIP), what-if diffing, re-scheduling. |
| `MOD-06` | **Workforce & Volunteer Management** | Core | Staff/volunteer profiles, certifications, shift rostering, check-in/out, task assignment, redeployment. |
| `MOD-07` | **Crowd Intelligence & Safety** | Streaming | Telemetry ingestion, occupancy/flow/queue computation, tiered safety alerts, incident command, playbooks. |
| `MOD-08` | **Interactive Event Digital Twin** | Compute + Core | Versioned spatial model (2D/3D), GIS/CAD import, live operational overlays, egress/surge simulation. |
| `MOD-09` | **Multi-Agent AI Orchestration** | Compute | Agent runtime, model gateway, tool registry & allow-lists, human-in-the-loop gates, eval & cost tracing. |
| `MOD-10` | **Participant Experience Ecosystem** | Core | Personalised agenda, wayfinding API, matchmaking, live Q&A/polls, archetype engagement plugins. |
| `MOD-11` | **Real-Time Communication Infrastructure** | Streaming | WebSocket/SSE fan-out, push/SMS/email orchestration, audience segmentation, emergency override delivery. |
| `MOD-12` | **Sustainability & Analytics Engine** | Core (+ Async) | Emission factor library, CO₂e/energy/waste calculators, executive/ESG dashboards, regulatory exports. |
| `MOD-13` | **Platform Integration Hub** | Core Edge | Outbound webhooks, inbound connector framework, schema translation, idempotency, dead-letter handling. |

*(Detailed subsystem breakdowns and dependency rules are in [MODULE_BREAKDOWN.md](file:///c:/EVENTVERSE-AI/MODULE_BREAKDOWN.md).)*

---

## 4. Communication Patterns Between Modules

| Pattern | Mechanism | Used For | Guarantees |
|---|---|---|---|
| **Synchronous In-Process Calls** | Typed internal module facades (never direct cross-module DB joins) | Reads/commands within the Core Platform Plane | Low latency, ACID where appropriate, strict modularity enforced by lint/arch tests |
| **Synchronous External/Inter-Plane** | REST/OpenAPI 3.1 (TypeScript Core ↔ Python AI/Optimisation Services; internal gRPC optional later) | Gateway → Core, Core ↔ Solver/AI Compute, Agent → Tool execution | Versioned, schema-validated, service-to-service auth, correlation IDs, timeout + circuit breaker, idempotency keys |
| **Asynchronous Domain Events** | Transactional Outbox → **NATS JetStream** (`ADR-005`) | State propagation (`schedule.published`, `incident.created`, `shift.updated`, `telemetry.ingested`) | At-least-once delivery, idempotent consumers, ordered per subject (`tenant.event.*`), DLQ |
| **Real-Time Client Push** | WebSocket / SSE backed by NATS subjects (Redis where low-latency coordination/cache is justified) | Live digital twin overlays, safety alerts, task dispatches, live agenda updates | Sub-2s p95 fan-out, reconnect with event cursor replay |
| **Job / Workflow Queues** | Lightweight durable queues in Phase 1–2; evaluate **Temporal** when durable multi-step AI/human-approval workflows demand it (`ADR-006`) | Long-running solver runs, multi-step AI agent workflows with pause/resume, ESG report generation | Checkpointed retries, cancellation, dead-letter visibility |

### Inter-Service API Contract Rules (TypeScript Core ↔ Python Services)
Because `ADR-002` adopts a polyglot backend (**TypeScript** core transactional platform + **Python** AI/ML/optimisation services), the boundary between them is strictly contract-governed:
1. **Single Source of Truth:** Versioned OpenAPI 3.1 specs (for sync HTTP) and JSON Schema / AsyncAPI specs (for NATS JetStream subjects) stored in a shared `/contracts` package.
2. **Generated Types/Clients:** CI generates TypeScript and Python models/clients from the specs to prevent drift.
3. **Propagation:** Every cross-service call propagates `traceparent` (OpenTelemetry), `x-correlation-id`, `x-tenant-id`, and the **caller's scoped authorisation context** (Python AI services never operate with blanket superuser DB access).
4. **Data Ownership:** Python services **never** write directly to Core PostgreSQL transactional tables; all state mutations flow back through Core APIs or domain events.

### Key Cross-Module Rule: Strict Data Ownership
- Modules **never** query another module's database tables directly.
- Cross-module reads happen via versioned internal APIs/facades or materialised read models fed by domain events.
- Every database transaction producing an external side effect writes to an **outbox table** in the same transaction to eliminate dual-write inconsistency.

---

## 5. Multi-Tenant & Data Architecture

### Tenant Isolation Model (`ADR-003`)
- **Tier 1 — Standard (Default Phase 1):** Pooled database with mandatory `tenant_id` column + PostgreSQL **Row-Level Security (RLS)** enforced at the database session level (`SET LOCAL app.tenant_id = ...`). Eliminates accidental cross-tenant queries even in the event of an application bug.
- **Tier 2 — Enterprise:** Dedicated database schema or dedicated database instance with tenant-specific encryption keys (BYOK optional).
- **Tier 3 — Sovereign / Government:** Dedicated single-tenant cluster deployed in a pinned geographic region or VPC.

### Purpose-Built Data Stores (Minimising Sprawl)
Instead of operating 6+ unrelated databases, Phase 1–2 standardises on **PostgreSQL 16+ with PostGIS and pgvector** (`ADR-004`):
- **PostgreSQL 16+ (Core Relational + Partitioned Telemetry)** — ACID transactional state for IAM, events, planning, workforce, incidents, sustainability, plus native time-partitioned tables for initial telemetry ingestion. *(TimescaleDB or a dedicated TSDB is deferred until Phase 3+ telemetry volume justifies additional operational overhead.)*
- **PostGIS** — Spatial venue models, zones, coordinates, geofences, routing graphs (`MOD-08`, `MOD-06`).
- **pgvector** — Tenant-scoped embeddings for RAG and semantic search (`MOD-03`).
- **Redis** — Justified caching, distributed locks, rate-limiting counters, and low-latency coordination.
- **S3-Compatible Object Storage** — Floor plans, CAD/DXF files, participant media, generated reports, audit archives.

---

## 6. External Integrations

| Category | Integration Pattern | Notes |
|---|---|---|
| **LLM & Embedding Models** | Unified Model Gateway adapter | Supports commercial frontier models (e.g., Gemini, OpenAI, Anthropic), fast low-cost models, and self-hosted/VPC endpoints for sovereign tenants. |
| **Ticketing & Payments** | Webhook + REST Adapter (`MOD-13`) | Sync attendee registrations, ticket tiers, check-in status (e.g., Stripe, Eventbrite, Luma, custom enterprise ticketing). No raw card data stored in EVENTVERSE AI. |
| **Identity Providers** | Managed OIDC-compatible provider behind an internal Identity Adapter (`ADR-010`) | Allows swapping providers or migrating to self-hosted (e.g., Keycloak) for sovereign deployments without rewriting core auth logic. |
| **Messaging Providers** | Strategy adapter with fallback chain | Push (FCM/APNs), Email (SES/Postmark), SMS/WhatsApp (Twilio/regional providers), Slack/Teams webhooks. |
| **IoT / Venue Telemetry** | MQTT / HTTP Ingestion Gateway | Edge-processed anonymised counts, gate turnstiles, weather APIs, air-quality/noise sensors. |
| **CAD / GIS / Maps** | Importer pipeline + tile server | GeoJSON, SVG, DXF export, Mapbox/MapLibre vector tiles for outdoor campus/city venues. |
| **Emission Factor Datasets** | Versioned ETL / API import | DEFRA, EPA, IEA, regional grid intensity feeds for `MOD-12`. |

---

## 7. Security & Trust Architecture

```mermaid
flowchart LR
    U["User / Client"] -->|"TLS 1.3 + OIDC JWT"| GW["API Gateway"]
    GW -->|"Verify Signature, Rate Limit, Tenant Header"| AUTHZ["Policy Engine (RBAC + ABAC)"]
    AUTHZ -->|"Allowed Scope + Context"| SVC["Module Handler"]
    SVC -->|"SET LOCAL app.tenant_id"| DB[("Postgres w/ RLS")]
    SVC -->|"Structured Audit Event"| AUD[("Append-Only Audit Log")]
    SVC -->|"Sanitised Tool Request"| AI["AI Orchestrator"]
    AI -->|"Allow-Listed Read/Draft Tools Only"| SVC
```

### Defence-in-Depth Controls
1. **Identity & Access:** Short-lived signed JWTs + rotating refresh tokens (HttpOnly/SameSite cookies for web), MFA enforcement for tenant admins and safety commanders, scoped machine-to-machine API keys.
2. **Authorisation:** Dual-layer check — **RBAC** (role permissions) + **ABAC** (tenant, event, assigned zone, active shift window). Default-deny everywhere.
3. **Tenant Boundary Enforcement:** Application-layer tenant context + PostgreSQL RLS + tenant-prefixed Redis keys + tenant-prefixed object storage paths + tenant-filtered vector search queries + tenant-scoped WebSocket channels.
4. **AI & Prompt-Injection Security:** Untrusted user content (participant Q&A, speaker bios, uploaded PDFs) is isolated as data, never interpolated into privileged system instructions. High-impact agent actions require cryptographic human approval tokens before execution.
5. **Secrets & Cryptography:** TLS 1.3 in transit, AES-256 at rest, KMS-managed secrets rotation, no secrets in code or logs, PII masking in telemetry/observability pipelines.
6. **Auditability:** Append-only, hash-chained or WORM-backed audit log capturing *who* (human or agent), *what*, *tenant/event*, *before/after diff*, *correlation ID*, and *timestamp*.

### Privacy, Residency & Regulatory Architecture (India-First, Global-Ready)
- **Initial Launch Region:** Deployed in **India** cloud region(s) to minimise latency and satisfy local data localisation expectations where applicable.
- **India DPDP Act Readiness:** Built-in primitives for **notice & granular consent capture**, **purpose limitation**, **Data Principal rights** (access, correction, erasure, grievance redressal workflows), **data minimisation**, **verifiable parental consent hooks** (relevant for university/under-18 student events), and **breach-notification audit trails**.
- **International Expansion Readiness:** Region-aware tenant metadata (`data_region`), pluggable retention policies, GDPR-compatible DPA/DSAR workflows, and exportable compliance evidence packs.

---

## 8. Deployment & Environments

- **Containerisation:** OCI containers for all backend services and workers.
- **Orchestration:** Managed container orchestration (**AWS ECS Fargate** `[PROPOSED]`, or Cloud Run on GCP) for Phases 1–3 — **Kubernetes is intentionally deferred** until the graduation criteria in `ADR-015` are met. Local development runs via Docker Compose.
- **Infrastructure as Code:** Terraform/OpenTofu for repeatable cloud provisioning across `dev`, `staging`, `perf`, and `prod` environments.
- **Zero-Downtime Releases:** Expand-and-contract database migrations, rolling/blue-green deployments, feature flags for progressive rollout of AI agents and digital twin layers.
- **Observability Stack:** OpenTelemetry collector exporting traces, metrics, and logs to vendor-neutral backends (e.g., Grafana/Prometheus/Tempo/Loki or managed equivalent).

---

## 9. Architectural Decision Status

Core architectural decisions (`ADR-001`–`ADR-011`) are `[CONFIRMED]` (with `ADR-006` Temporal `[DEFERRED]`). Detailed technology evaluations and standards recommendations (`ADR-012`–`ADR-017`) are documented in [TECHNICAL_DECISIONS.md](file:///c:/EVENTVERSE-AI/TECHNICAL_DECISIONS.md) and [ENGINEERING_STANDARDS.md](file:///c:/EVENTVERSE-AI/ENGINEERING_STANDARDS.md) as `[PROPOSED]` awaiting final approval before Phase 0 scaffolding.
