# Module Breakdown — EVENTVERSE AI

**Version:** 0.2.0-finalised-baseline
**Last Updated:** 2026-12-28
**Status:** Architecture Finalised (Pending Vendor/Detail Validation Before Phase 0)

> [!NOTE]
> Each module defines a strict **bounded context**, its internal **subsystems**, owned **data domains**, **interfaces**, and **upstream/downstream dependencies**. Modules communicate only through documented APIs or domain events — never via shared database tables.

---

## 1. Module Dependency Overview

```mermaid
flowchart TD
    M01["MOD-01: IAM & Multi-Tenancy"]
    M02["MOD-02: Event Core Domain"]
    M13["MOD-13: Integration Hub"]
    M03["MOD-03: Event Intelligence"]
    M04["MOD-04: AI Planning & Mgmt"]
    M05["MOD-05: Scheduling & Optimisation"]
    M06["MOD-06: Workforce & Volunteers"]
    M07["MOD-07: Crowd & Safety"]
    M08["MOD-08: Digital Twin"]
    M09["MOD-09: Multi-Agent AI"]
    M10["MOD-10: Participant Experience"]
    M11["MOD-11: Real-Time Comms"]
    M12["MOD-12: Sustainability & Analytics"]

    M02 --> M01
    M13 --> M01
    M03 --> M02
    M04 --> M02
    M04 --> M03
    M05 --> M02
    M06 --> M02
    M06 --> M05
    M08 --> M02
    M07 --> M02
    M07 --> M08
    M11 --> M01
    M11 --> M02
    M10 --> M02
    M10 --> M08
    M10 --> M11
    M12 --> M02
    M12 --> M07
    M12 --> M06
    M09 --> M03
    M09 --> M04
    M09 --> M05
    M09 --> M06
    M09 --> M07
    M09 --> M11
    M09 --> M12
```

---

## 2. Detailed Module Specifications

### `MOD-01` — Identity, Access & Multi-Tenancy
- **Purpose:** Security spine and tenant control plane for the entire platform.
- **Subsystems:**
  1. *Tenant Provisioning & Config* — Tenant lifecycle, plans, feature flags, quotas, region pinning metadata.
  2. *Authentication Service (Identity Adapter)* — Provider-agnostic OIDC wrapper integrating the managed OIDC provider initially (with migration path to self-hosted Keycloak), MFA, session/refresh token management, machine API keys.
  3. *Authorisation Policy Engine* — RBAC role definitions, ABAC attribute evaluator (tenant, event, zone, shift time).
  4. *Audit & Compliance Ledger* — Append-only audit log writer, query/export API, retention policies.
- **Owned Data:** Tenants, users, memberships, roles, policies, API keys, audit events.
- **Dependencies:** None (foundational).

---

### `MOD-02` — Event Core Domain
- **Purpose:** Canonical system of record for event entities, structures, and lifecycle state.
- **Subsystems:**
  1. *Organisation & Series Registry* — Portfolios, annual editions, branding, archetype templates.
  2. *Venue & Asset Catalogue* — Venues, rooms/stages, capacity metadata, AV/equipment inventory.
  3. *Program & Session Registry* — Tracks, streams, sessions, speakers, sponsors, exhibitors, brackets/rubrics (via extensible archetype schemas).
  4. *Participant & Credential Directory* — Attendee records (synced from ticketing), ticket tiers, check-in status, badge/credential references.
  5. *Event Lifecycle State Machine* — `Draft → Planning → Published → Live → Closing → Archived`.
- **Owned Data:** Organisations, events, editions, venues, rooms, tracks, sessions, assets, participants, registrations.
- **Dependencies:** `MOD-01`.

---

### `MOD-03` — Event Intelligence Engine
- **Purpose:** Transforms raw operational and historical data into grounded, queryable intelligence for humans and AI agents.
- **Subsystems:**
  1. *Ingestion & Normalisation Pipeline* — Event-driven ETL capturing documents, notes, budgets, feedback, and post-event summaries.
  2. *Scoped Semantic Search & RAG Index* — Document chunking, tenant/event-tagged vector embeddings, hybrid keyword + vector retrieval.
  3. *KPI & Readiness Scorer* — Continuous calculation of event readiness, milestone velocity, budget variance, SLA adherence.
  4. *Anomaly & Benchmark Engine* — Statistical drift detection (e.g., registration drop, vendor delay trend) and intra-tenant historical comparison.
- **Owned Data:** Knowledge documents, embeddings, KPI snapshots, anomaly records, benchmark aggregates.
- **Dependencies:** `MOD-01`, `MOD-02` (subscribes to events from `MOD-04`..`MOD-12`).

---

### `MOD-04` — AI Event Planning and Management
- **Purpose:** Manages structured event plans, dependencies, budgets, risks, and AI-assisted drafting.
- **Subsystems:**
  1. *Brief & Goal Structuring* — Captures constraints, objectives, target capacity, budget, and archetype assumptions.
  2. *Work Breakdown & Milestone Tracker* — Tasks, dependencies (DAG), owners, critical path, readiness gates.
  3. *Budget & Procurement Planner* — Cost categories, quotes, committed vs. actual spend, variance alerts.
  4. *Risk Register & Compliance Checklist* — Permits, insurance, safety plans, mitigation owners, status.
  5. *Run-of-Show Composer* — Minute-by-minute operational cue sheet linked to sessions, rooms, and staff roles.
  6. *Draft Versioning & Approval Workflow* — Side-by-side diffs for AI-generated proposals, human sign-off.
- **Owned Data:** Plans, WBS items, milestones, budget lines, risks, run-of-show cues, approvals.
- **Dependencies:** `MOD-01`, `MOD-02`, `MOD-03` (and invokes `MOD-09` for AI generation).

---

### `MOD-05` — Intelligent Scheduling and Resource Optimisation
- **Purpose:** Deterministic constraint-solving engine for conflict-free schedules, resources, and live re-scheduling.
- **Subsystems:**
  1. *Constraint Compiler* — Translates domain entities (rooms, speakers, equipment, buffers, curfews, preferences) into formal solver variables and constraints.
  2. *Combinatorial Solver Worker* — Stateless scalable compute workers running CP-SAT / MIP optimisation with configurable time budgets and objective weights.
  3. *Infeasibility Explainer* — Extracts minimal conflicting constraint sets and recommends ranked relaxations.
  4. *What-If & Disruption Diff Engine* — Computes minimal-perturbation updates when inputs change live; outputs structured add/move/cancel diffs.
  5. *Schedule Snapshot & Publishing* — Immutable versioned schedule releases triggering downstream notifications.
- **Owned Data:** Solver jobs, constraint sets, candidate solutions, schedule versions, disruption scenarios.
- **Dependencies:** `MOD-01`, `MOD-02`, `MOD-08` (optional walking-distance matrix).

---

### `MOD-06` — Workforce and Volunteer Management
- **Purpose:** End-to-end staffing lifecycle from role design through live task dispatch.
- **Subsystems:**
  1. *Personnel & Certification Registry* — Profiles, skills, licenses, emergency contacts, consent flags.
  2. *Demand Forecasting & Shift Rosterer* — Generates role-by-zone shift demand from schedules and venue capacities; builds rule-compliant rosters.
  3. *Onboarding & Briefing Distribution* — Role manuals, zone maps, quiz/acknowledgement tracking.
  4. *Attendance & Check-In Service* — QR/NFC/optional geofenced shift check-in, break tracking, no-show escalation.
  5. *Live Task Dispatch & Redeployment* — Assigns operational tasks, tracks `Pending → Accepted → In Progress → Complete`, supports emergency redeployment.
- **Owned Data:** Staff profiles, certifications, roles, shifts, assignments, attendance logs, tasks.
- **Dependencies:** `MOD-01`, `MOD-02`, `MOD-05` (demand alignment), `MOD-11` (dispatches).

---

### `MOD-07` — Crowd Intelligence and Safety Monitoring
- **Purpose:** Real-time situational awareness, early-warning crowd analytics, and incident command.
- **Subsystems:**
  1. *Telemetry Ingestion Gateway* — High-throughput HTTP/MQTT collector validating, deduplicating, and tagging sensor/gate/manual counts.
  2. *Stream Aggregation & Flow Engine* — Rolling-window occupancy, utilisation %, inflow/outflow velocity, queue wait estimation.
  3. *Forecasting & Bottleneck Predictor* — Short-horizon (15–60 min) density projection combining schedule transitions + live flow.
  4. *Safety Alert & Threshold Engine* — Tiered alerting (`Advisory`, `Warning`, `Critical`), hysteresis/de-duplication to prevent alert fatigue.
  5. *Incident Command & Playbook Engine* — Incident lifecycle, SOP checklists, multi-team assignments, timeline reconstruction.
  6. *Privacy Guardrail Layer* — Enforces aggregation-only ingestion and blocks unauthorised biometric payloads.
- **Owned Data:** Telemetry time-series, zone states, forecasts, alert rules, active alerts, incidents, SOP playbooks.
- **Dependencies:** `MOD-01`, `MOD-02`, `MOD-08` (zone geometry/capacity), `MOD-11` (alert delivery).

---

### `MOD-08` — Interactive Event Digital Twin
- **Purpose:** Authoritative spatial model of venues supporting live overlays and pre-event simulation.
- **Subsystems:**
  1. *Spatial Model & Geometry Store* — Versioned GeoJSON/PostGIS hierarchy (venue → floor → zone → exit/gate/asset/booth).
  2. *CAD / Map Importer & Calibrator* — Imports SVG/GeoJSON/DXF exports/image underlays with coordinate registration.
  3. *Routing & Accessibility Graph* — Wayfinding graph supporting step-free/accessible paths and dynamic blocked-zone weights.
  4. *Live Layer Aggregator* — Streams real-time occupancy, incidents, asset status, and consented staff locations onto the spatial model.
  5. *Simulation Sandbox* — Pre-event scenario runner (peak ingress/egress, exit closure, stage changeover) using flow/queuing models.
  6. *3D Scene Metadata Exporter* — Serves lightweight extruded/glTF-ready metadata designed for 2D/2.5D rendering initially (`MapLibre GL / deck.gl`) and incremental **Three.js** 3D extensions.
- **Owned Data:** Spatial models, map versions, layers, zones, routing graphs, simulation runs.
- **Dependencies:** `MOD-01`, `MOD-02` (consumes live states from `MOD-07` and `MOD-06`).

---

### `MOD-09` — Multi-Agent AI Orchestration
- **Purpose:** Secure, observable, and governed runtime for all AI agents and model interactions.
- **Subsystems:**
  1. *Model Gateway & Router* — Provider-agnostic interface with fallback chains, caching, rate limits, and token/cost accounting.
  2. *Agent Registry & Policy Guard* — Defines specialised agents, system prompts, allowed tool sets, memory boundaries, and risk tiers.
  3. *Workflow & Orchestration Runtime* — Executes single-agent and multi-agent handoffs behind a workflow abstraction (lightweight durable queues initially; **Temporal** evaluated when long-running human-approval workflows require it per `ADR-006`).
  4. *Tool Execution Broker* — Validates typed tool schemas, enforces caller's RBAC/ABAC context (never escalates privileges), logs side effects.
  5. *Prompt-Injection & Output Guardrails* — Input delimiting, schema validation, PII redaction, citation/grounding checks.
  6. *Evaluation & Observability Harness* — Offline golden test sets, online hallucination/latency/cost telemetry.
- **Owned Data:** Agent definitions, workflow runs, tool call logs, approval gates, model usage/cost ledger, eval runs.
- **Dependencies:** `MOD-01`, `MOD-03`, and invokes typed APIs of `MOD-04`, `MOD-05`, `MOD-06`, `MOD-07`, `MOD-11`, `MOD-12`.

---

### `MOD-10` — Participant Experience Ecosystem
- **Purpose:** Attendee-facing APIs and pluggable engagement capabilities.
- **Subsystems:**
  1. *Personalised Agenda & Discovery* — Bookmarks, conflict alerts, recommendations based on interests/tracks.
  2. *Wayfinding & Live Crowd Companion* — Turn-by-turn venue guidance, accessible routes, real-time queue/busy indicators.
  3. *Engagement & Interaction Plugins* — Live Q&A, polls, feedback ratings, hackathon submissions/leaderboards, booth check-ins.
  4. *Matchmaking & Networking* — Opt-in attendee/mentor/exhibitor discovery with privacy controls.
  5. *Offline Sync Packager* — Generates compact, cacheable event bundles (schedule + map + key info) optimised for the **PWA-first** client in low-connectivity venues.
- **Owned Data:** Participant preferences, bookmarks, feedback, Q&A/polls, opt-in matchmaking profiles, plugin state.
- **Dependencies:** `MOD-01`, `MOD-02`, `MOD-08`, `MOD-11`.

---

### `MOD-11` — Real-Time Communication Infrastructure
- **Purpose:** Reliable, low-latency, multi-channel messaging and alert fabric.
- **Subsystems:**
  1. *Realtime Socket Broker* — Manages authenticated WebSocket/SSE connections, heartbeats, channel subscriptions, cursor replay.
  2. *Audience Segmentation Engine* — Resolves dynamic targets by role, event, track, zone, ticket tier, or custom filter.
  3. *Channel Dispatcher & Adapters* — Unified delivery pipeline across in-app, push, email, SMS, and webhook bridges.
  4. *Emergency Override & Escalation* — High-priority bypass lanes, multi-channel fallback, read/acknowledgement receipts.
  5. *Template, i18n & Preference Manager* — Localised templates, quiet hours, opt-out compliance (except safety overrides).
- **Owned Data:** Channels, templates, campaigns/messages, delivery receipts, preferences, dead-letter queue.
- **Dependencies:** `MOD-01`, `MOD-02`.

---

### `MOD-12` — Sustainability and Analytics Engine
- **Purpose:** Operational reporting, ESG/carbon accounting, and executive decision intelligence.
- **Subsystems:**
  1. *Activity Data Collector* — Aggregates energy, generator fuel, travel mode/distance estimates, waste streams, water, catering volumes.
  2. *Emission Factor Registry* — Versioned, source-attributed conversion factors (grid mix, transport, materials).
  3. *Carbon & Impact Calculator* — Deterministic computation engine producing total CO₂e, per-attendee intensity, and waste diversion rates.
  4. *Analytics Mart & Dashboards* — Cross-domain read models for attendance, operational SLAs, incident response times, and budget vs. actual.
  5. *Report Exporter & Recommendations* — Structured CSV/JSON/PDF report generation and sustainability intervention modelling.
- **Owned Data:** Emission factors, sustainability inputs, computed footprints, analytics aggregates, generated reports.
- **Dependencies:** `MOD-01`, `MOD-02`, `MOD-06`, `MOD-07` (read-only via events/APIs).

---

### `MOD-13` — Platform Integration Hub
- **Purpose:** Decouples third-party SaaS, ticketing, IoT, and enterprise systems from core domain logic.
- **Subsystems:**
  1. *Connector Framework* — Standardised inbound/outbound adapters for external payment gateways, ticketing platforms, IoT, and enterprise SaaS with schema mapping and tenant-scoped credentials.
  2. *Webhook Delivery Engine* — Signed outbound webhooks (`HMAC-SHA256`), exponential backoff retries, delivery logs, replay UI/API.
  3. *Idempotency & Reconciliation Layer* — Prevents duplicate imports from external ticketing/payment webhooks and flags drift.
- **Owned Data:** Connections, webhook subscriptions, delivery attempts, sync cursors, DLQ entries.
- **Dependencies:** `MOD-01`.

---

## 3. Dependency Rules (Enforced in CI)

1. **No Circular Dependencies:** `MOD-01` and `MOD-02` must never depend on higher-level feature modules.
2. **Event-First Side Effects:** Notifications (`MOD-11`), intelligence indexing (`MOD-03`), and analytics (`MOD-12`) must subscribe to domain events rather than creating tight synchronous coupling in core write paths.
3. **Human-in-the-Loop Firewall:** `MOD-09` (AI Orchestration) may *read* and *propose drafts* across modules, but any destructive, externally broadcast, or safety-critical mutation must pass through an explicit human approval state owned by the target domain module.
4. **No Cross-Module SQL:** Automated architecture tests will forbid importing another module's repository/ORM entities.
5. **Polyglot Contract Rule:** All calls and events between the TypeScript Core Platform and Python AI/Optimisation services must conform to generated OpenAPI 3.1 / AsyncAPI contracts in `/contracts` (`ADR-002`).
