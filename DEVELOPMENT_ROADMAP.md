# Development Roadmap — EVENTVERSE AI

**Version:** 0.2.0-finalised-baseline
**Last Updated:** 2026-12-28
**Status:** Baseline Finalised — Pending Final Vendor/Tooling Validation

> [!IMPORTANT]
> Timelines below are **indicative phase durations** assuming a dedicated cross-functional engineering team (backend, frontend, data/ML, DevOps). They will be calibrated once team size, beachhead event archetype, and approved tech stack (`TECHNICAL_DECISIONS.md`) are confirmed.

---

## 1. Strategic Sequencing Overview

```mermaid
flowchart LR
    P0["Phase 0: Architecture & Contract Lock"] --> P1["Phase 1: Core OS Foundation"]
    P1 --> P2["Phase 2: Intelligence, AI Planning & Optimisation"]
    P2 --> P3["Phase 3: Live Ops, Crowd Safety & 2D Digital Twin"]
    P3 --> P4["Phase 4: Multi-Agent AI, 3D Twin & Participant Ecosystem"]
    P4 --> P5["Phase 5: Sustainability, Scale & Enterprise Ecosystem"]
```

---

## 2. Phase-by-Phase Plan

### Phase 0 — Architecture Setup & Contract Lock *(2–3 weeks)*
- **Objective:** Finalise remaining vendor/tooling choices and stand up a clean engineering scaffold.
- **Deliverables:**
  - Close remaining `[PROPOSED]` technology/vendor approvals in [TECHNICAL_DECISIONS.md](file:///c:/EVENTVERSE-AI/TECHNICAL_DECISIONS.md) (`ADR-012`–`ADR-017`) and [ENGINEERING_STANDARDS.md](file:///c:/EVENTVERSE-AI/ENGINEERING_STANDARDS.md).
  - Monorepo structure using `pnpm` + Turborepo (`[PROPOSED]`) separating `core-ts` (TypeScript + Fastify), `compute-py` (Python + FastAPI + `uv`), `web-pwa` (React + Vite PWA), and `/contracts` (OpenAPI 3.1 + AsyncAPI 3.x / JSON Schema).
  - CI/CD skeleton, lint/format/security-scan gates, and contract codegen check.
  - Local containerised dev environment (`PostgreSQL 16 + PostGIS + pgvector`, `Redis`, `NATS JetStream`).
  - Initial OpenAPI 3.1 contract drafts for `MOD-01` and `MOD-02` and AsyncAPI specs for core domain events.
  - Baseline threat model (including India DPDP Act privacy checklist) and multi-tenant isolation test strategy.
- **Exit Gate:** All remaining vendor selections recorded; reproducible local environment; CI pipeline green on empty scaffold.

---

### Phase 1 — Core OS Foundation (`MOD-01`, `MOD-02`, `MOD-13` core, `MOD-11` baseline) *(8–10 weeks)*
- **Objective:** Establish the secure, multi-tenant, API-first backbone that every higher-level capability relies on.
- **Key Deliverables:**
  - **`MOD-01`:** Tenant provisioning, managed OIDC Identity Adapter (`ADR-010`), MFA, RBAC+ABAC policy engine, PostgreSQL RLS enforcement, append-only audit log, India DPDP consent primitives.
  - **`MOD-02`:** Canonical event hierarchy (`Tenant → Series → Event → Venue → Track → Session → Asset`), archetype templates (prioritising university festivals, hackathons, technical events, and conferences), lifecycle state machine.
  - **Outbox + NATS JetStream:** Reliable domain event publishing with idempotent consumer base library and dead-letter handling (`ADR-005`).
  - **`MOD-13` (Baseline):** Outbound signed webhooks + first external payment/ticketing gateway adapter (`ADR-011`).
  - **`MOD-11` (Baseline):** Real-time WebSocket/SSE gateway + email/in-app notification dispatcher.
  - Observability spine: OpenTelemetry tracing, structured logging, health/readiness probes.
- **Testing Requirements:**
  - Automated multi-tenant isolation suite (attempt cross-tenant read/write/list across every endpoint).
  - RBAC/ABAC matrix tests (default-deny verification).
  - Outbox & idempotency failure-injection tests.
  - Contract tests generated from OpenAPI specs.
- **Integration Milestone (`M1`):** Organiser can create a tenant & event, configure venues/tracks/sessions, invite team members with scoped roles, sync registrations via webhook, and broadcast a live notification.

---

### Phase 2 — Planning, Optimisation & Event Intelligence (`MOD-03`, `MOD-04`, `MOD-05`, `MOD-06`) *(10–12 weeks)*
- **Objective:** Deliver high-value pre-event intelligence and deterministic planning workflows powered by real models and solvers.
- **Key Deliverables:**
  - **`MOD-03` (v1):** Document ingestion, tenant-scoped hybrid RAG index (`pgvector`), core readiness KPIs.
  - **`MOD-04`:** Brief structuring, WBS/milestones DAG, budget tracker, risk register, run-of-show composer, AI draft + human approval workflow.
  - **`MOD-05`:** Formal constraint compiler, deterministic solver workers (`OR-Tools` CP-SAT), infeasibility explanation, schedule versioning, what-if diffing.
  - **`MOD-06`:** Personnel & certifications, shift demand generation, roster builder, QR check-in, basic task dispatch.
  - **Initial `MOD-09` (Core Gateway):** Provider-agnostic LLM gateway, token/cost accounting, prompt-injection delimiters, golden eval harness (single-agent Planning & Scheduling copilots first).
- **Testing Requirements:**
  - Solver correctness, optimality, and timeout tests across synthetic stress datasets (10 to 500+ sessions).
  - AI evaluation suite: groundedness, schema validity, citation accuracy, refusal of out-of-scope/injected instructions.
  - End-to-end journey test: *Brief → AI Plan → Optimised Schedule → Roster → Approved Baseline*.
- **Integration Milestone (`M2`):** First real-world validation pilot — a university festival, hackathon, technical event, or conference successfully planned, scheduled, and staffed end-to-end inside EVENTVERSE AI.

---

### Phase 3 — Live Operations, Crowd Safety & 2D Digital Twin (`MOD-07`, `MOD-08` 2D, `MOD-11` full) *(10–12 weeks)*
- **Objective:** Turn EVENTVERSE AI into a real-time command-and-control operating system during live events.
- **Key Deliverables:**
  - **`MOD-08` (2D/2.5D Digital Twin):** PostGIS spatial model, GeoJSON/SVG/image underlay importer, zone capacities, exits/gates, routing & accessibility graph, live heatmap overlay (`MapLibre GL / deck.gl`).
  - **`MOD-07`:** High-throughput telemetry ingestion (HTTP/MQTT), partitioned PostgreSQL aggregations *(evaluate TimescaleDB/dedicated TSDB only if benchmarks require it per `ADR-004`)*, inflow/outflow/queue estimators, tiered alert engine with hysteresis, incident command & SOP playbooks.
  - **`MOD-06` (Live):** Real-time task dispatch, acknowledgement tracking, dynamic redeployment linked to incidents/zones.
  - **`MOD-11` (Full):** SMS/Push/WhatsApp adapters, fallback chains, emergency override lane with acknowledgement receipts.
  - **`MOD-05` (Live Re-scheduling):** Rapid disruption handling producing minimal-perturbation diffs.
- **Testing Requirements:**
  - Load testing: simulate 10,000+ telemetry events/sec and 20,000+ concurrent WebSocket connections.
  - Chaos testing: simulate broker restart, external SMS provider outage (verify fallback), LLM timeout (verify deterministic alerting continues unaffected).
  - Safety-alert latency verification (`p95 < 1 s` trigger, `< 2 s` command-centre delivery).
- **Integration Milestone (`M3`):** Shadow/live command-centre trial on a real event with live crowd feeds, incident playbooks, and zero unplanned downtime.

---

### Phase 4 — Multi-Agent Orchestration, 3D Twin & Participant Ecosystem (`MOD-09` full, `MOD-08` 3D, `MOD-10`) *(10–14 weeks)*
- **Objective:** Unlock coordinated multi-agent intelligence, elevated attendee experience, and richer spatial simulation.
- **Key Deliverables:**
  - **`MOD-09` (Full):** Multi-agent coordination runtime (Planning, Scheduling, Staffing, Safety, Experience, Sustainability agents) — evaluate and adopt **Temporal** (`ADR-006`) if multi-step human-approval workflows justify it; strict tool allow-lists and full trace/cost auditing.
  - **`MOD-08` (Simulation + 3D):** Pre-event ingress/egress surge simulator, blocked-exit scenario testing, **Three.js** 3D venue extension (`ADR-008`).
  - **`MOD-10`:** Participant **PWA-first** companion (`ADR-009`) (personalised agenda, accessible wayfinding, live Q&A/polls, opt-in matchmaking, offline-cached bundle, first archetype engagement plugins). Evaluate native app roadmap based on field-ops feedback.
- **Testing Requirements:**
  - Red-team / adversarial prompt-injection tests across participant Q&A, uploaded docs, and agent tool calls.
  - Offline sync and reconnect conflict-resolution tests on degraded networks.
  - Multi-agent loop-prevention, budget-cap, and approval-gate verification.
  - Accessibility audit (WCAG 2.1 AA).
- **Integration Milestone (`M4`):** Full-lifecycle event with live participant app, wayfinding, 3D command-centre twin, and audited multi-agent recommendations approved by human operators.

---

### Phase 5 — Sustainability, Global Scale & Enterprise Ecosystem (`MOD-12`, Multi-Region, Marketplace) *(Ongoing / 8–12 weeks)*
- **Objective:** Complete ESG intelligence, enterprise compliance posture, and global extensibility.
- **Key Deliverables:**
  - **`MOD-12`:** Versioned emission factor registry, deterministic CO₂e/waste/energy calculators, intervention modelling, ISO 20121 / GHG-aligned PDF/CSV/JSON exports.
  - **Enterprise & Sovereign Tiers:** Dedicated DB/cluster deployment automation, BYOK encryption, multi-region active-active/pinned residency, SAML/SCIM enterprise provisioning.
  - **Ecosystem & Extensibility:** Public developer portal, versioned plugin/connector SDK, certified IoT/ticketing vendor integrations.
  - **Compliance Readiness:** SOC 2 Type II & ISO 27001 evidence automation, external penetration testing.
- **Integration Milestone (`M5`):** Enterprise/government-ready deployment with audited ESG reporting and multi-region residency validation.

---

## 3. Cross-Phase Testing & Quality Gates

Every phase enforces these non-negotiable gates before merging to `main` or promoting to production:

| Test Category | Minimum Scope |
|---|---|
| **Unit Tests** | Domain logic, state machines, policy evaluators, emission formulas, constraint compilers. |
| **Integration Tests** | Real PostgreSQL (+RLS/PostGIS/pgvector), Redis, and NATS JetStream containers (no mocked DBs). |
| **Multi-Tenant Isolation** | Automated negative tests proving Tenant A cannot access Tenant B's records, vectors, sockets, or files. |
| **Contract Tests** | OpenAPI & async event schema backward-compatibility checks. |
| **Performance & Load** | Automated k6/Locust suites run before Phase 3+ releases. |
| **Security & SAST/DAST** | Dependency scanning, container scanning, secrets detection, SAST in CI; periodic external pen-tests. |
| **AI Evaluation Harness** | Versioned golden datasets measuring accuracy, structured output validity, safety, latency, and cost per run. |

---

## 4. Recommended Next Development Task (Post-Approval)

Once the architecture documents and ADRs are approved:
1. **Task 1:** Execute **Phase 0** — initialise the monorepo structure (`core-ts`, `compute-py`, `web-pwa`, `/contracts`), Docker Compose backing services (`PostgreSQL 16 + PostGIS + pgvector`, `Redis`, `NATS JetStream`), CI quality gates, and publish the draft OpenAPI 3.1 / AsyncAPI specifications for `MOD-01` and `MOD-02`.
2. *Do not build UI screens or AI agents before `MOD-01` tenant isolation and `MOD-02` canonical domain schemas pass integration tests.*
