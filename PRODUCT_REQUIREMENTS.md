# Product Requirements Document (PRD) — EVENTVERSE AI

**Version:** 0.2.0-finalised-baseline
**Last Updated:** 2026-12-28
**Status:** Baseline Finalised — Pending Vendor/Detail Validation

> [!NOTE]
> Legend: `[CONFIRMED]` = stated directly in project vision; `[ASSUMPTION]` = inferred baseline requiring confirmation; `[PROPOSED]` = recommended capability/target requiring sign-off.

---

## 1. Purpose and Scope

This document defines the functional requirements (`FR`), non-functional requirements (`NFR`), user categories, and major end-to-end user journeys for **EVENTVERSE AI**. It intentionally avoids prescribing UI layouts or low-level implementation details.

### Out of Scope for Phase 1 Foundation `[CONFIRMED]`
- Building a proprietary payment processor or independent payment processing system (integrate strictly with external payment gateways and ticketing APIs).
- Proprietary hardware manufacturing (e.g., cameras, turnstiles, RFID readers, LiDAR sensors).
- Unsupervised autonomous execution of life-safety or emergency evacuation orders by AI agents.
- Native iOS/Android mobile apps in Phase 1 (PWA-first strategy adopted; native apps retained as a future extension).

---

## 2. User Categories & Personas

| ID | Category | Typical Roles | Primary Needs | Status |
|---|---|---|---|---|
| `USR-01` | **Tenant / Organisation Admin** | University dean, conference org owner, enterprise PMO, civic agency admin | Tenant setup, SSO, billing/quotas, RBAC policies, data governance, portfolio analytics | `[CONFIRMED]` |
| `USR-02` | **Event Director / Producer** | Head organiser, festival director, summit chair | End-to-end planning, AI-assisted run-of-show, budget/risk oversight, readiness dashboards | `[CONFIRMED]` |
| `USR-03` | **Operations & Safety Commander** | Floor manager, crowd safety officer, emergency liaison | Live digital twin, density/flow alerts, incident command, broadcast escalation, audit log | `[CONFIRMED]` |
| `USR-04` | **Scheduler & Resource Planner** | Program chair, logistics lead, venue coordinator | Conflict-free scheduling, room/asset allocation, turnaround optimization, rapid re-scheduling | `[CONFIRMED]` |
| `USR-05` | **Workforce / Volunteer Coordinator** | HR/staffing lead, volunteer captain | Role definitions, shift rostering, skill matching, attendance tracking, dynamic redeployment | `[CONFIRMED]` |
| `USR-06` | **Field Staff / Volunteer** | Steward, medic, security guard, AV tech, student volunteer | Mobile shift schedule, task dispatch, check-in, incident reporting, low-friction comms | `[CONFIRMED]` |
| `USR-07` | **Participant / Attendee** | Student, hacker, delegate, spectator, VIP | Personalised schedule, wayfinding, live updates, networking/Q&A, accessibility support | `[CONFIRMED]` |
| `USR-08` | **Partner / Vendor / Contributor** | Speaker, judge, sponsor, exhibitor, AV/catering vendor | Self-service portal for assets, booth/load-in slots, session briefings, status updates | `[ASSUMPTION]` |
| `USR-09` | **Sustainability & Compliance Officer** | ESG analyst, auditor, municipal permit officer | Carbon/waste/energy metrics, safety compliance logs, exportable regulatory reports | `[CONFIRMED]` |
| `USR-10` | **Platform Operator (Internal)** | SaaS SRE, security engineer, support engineer | Tenant provisioning, observability, abuse protection, model/cost telemetry (strictly audited) | `[ASSUMPTION]` |

---

## 3. Functional Requirements

Requirements are grouped by architectural module (see [MODULE_BREAKDOWN.md](file:///c:/EVENTVERSE-AI/MODULE_BREAKDOWN.md)).

### 3.1 Platform Foundation: Multi-Tenancy, IAM & Core Event Domain (`MOD-01`, `MOD-02`)
- **`FR-001`** `[CONFIRMED]` The system shall isolate all tenant data, configurations, AI memory/context, and real-time channels so that no tenant can read or infer another tenant's data.
- **`FR-002`** `[CONFIRMED]` The system shall support standards-based authentication (OIDC/OAuth 2.0, MFA for privileged roles, and optional enterprise SSO/SAML) and fine-grained RBAC + ABAC scoped by tenant, event, zone, and time window.
- **`FR-003`** `[CONFIRMED]` The system shall maintain a canonical event hierarchy: `Tenant → Portfolio/Series → Event Edition → Venue/Zone → Track/Stream → Session/Activity → Resource/Asset`.
- **`FR-004`** `[CONFIRMED]` The system shall support extensible metadata/templates so each event archetype (hackathon, conference, festival, sports, exhibition, government) configures custom workflows without schema forks.
- **`FR-005`** `[ASSUMPTION]` The system shall record immutable audit logs for all privileged actions, permission changes, safety overrides, and AI-initiated tool executions.

### 3.2 Event Intelligence Engine (`MOD-03`)
- **`FR-010`** `[CONFIRMED]` The system shall ingest and normalise structured and unstructured event data (schedules, budgets, venue specs, staffing logs, participant feedback, historical event outcomes) into a queryable intelligence store.
- **`FR-011`** `[CONFIRMED]` The system shall compute real-time operational KPIs, readiness scores, SLA breaches, and anomaly alerts across planning and live phases.
- **`FR-012`** `[PROPOSED]` The system shall maintain a scoped semantic retrieval index (RAG) per tenant/event so AI agents ground answers in authoritative event documents rather than stale or generic knowledge.
- **`FR-013`** `[ASSUMPTION]` The system shall allow cross-event benchmarking *within the same tenant* (and anonymised aggregate benchmarks across opted-in tenants only).

### 3.3 AI Event Planning and Management (`MOD-04`)
- **`FR-020`** `[CONFIRMED]` Users shall be able to generate a structured event plan (phases, milestones, work breakdown structure, role requirements, risk register, run-of-show draft) from a natural-language brief and constraints.
- **`FR-021`** `[CONFIRMED]` The system shall support iterative refinement, dependency tracking, task ownership, status transitions, and approval workflows for planning artefacts.
- **`FR-022`** `[PROPOSED]` Every AI-generated planning artefact shall display its assumptions, source references, confidence/risk flags, and require explicit human approval before publishing to live operations or external participants.

### 3.4 Intelligent Scheduling and Resource Optimisation (`MOD-05`)
- **`FR-030`** `[CONFIRMED]` The system shall model hard constraints (room capacity, equipment requirements, speaker availability, setup/teardown buffers, curfews) and soft constraints (topic balance, walking distance, VIP preferences, audience overlap).
- **`FR-031`** `[CONFIRMED]` The system shall generate conflict-free candidate schedules and resource allocations using deterministic optimisation solvers — not LLM guesswork alone.
- **`FR-032`** `[CONFIRMED]` The system shall support rapid "what-if" simulation and incremental re-scheduling during live disruptions (e.g., delayed speaker, closed hall, weather event), producing a minimal-perturbation diff for organiser approval.
- **`FR-033`** `[ASSUMPTION]` The system shall detect and explain constraint infeasibility (e.g., which rooms or speakers cause a conflict) and propose ranked relaxation options.

### 3.5 Workforce and Volunteer Management (`MOD-06`)
- **`FR-040`** `[CONFIRMED]` The system shall manage staff and volunteer profiles, certifications (e.g., first aid, rigging, security license), skills, availability, and emergency contacts.
- **`FR-041`** `[CONFIRMED]` The system shall generate and publish shift rosters matching role demand per zone/time window against skills, labour rules (rest breaks, max hours), and availability.
- **`FR-042`** `[CONFIRMED]` Field personnel shall check in/out (QR/NFC/optional geofence), receive prioritised tasks/dispatches, and acknowledge receipt or escalate blockers in real time.
- **`FR-043`** `[CONFIRMED]` Coordinators shall be able to dynamically redeploy available nearby personnel in response to incidents or crowd spikes.

### 3.6 Crowd Intelligence and Safety Monitoring (`MOD-07`)
- **`FR-050`** `[CONFIRMED]` The system shall ingest streaming telemetry from heterogeneous sources (manual headcount logs, gate/turnstile scans, Wi-Fi/BLE aggregates, camera-derived anonymised density counts, IoT environmental sensors, weather feeds).
- **`FR-051`** `[CONFIRMED]` The system shall compute zone occupancy, utilisation percentage, inflow/outflow velocity, dwell/queue time estimates, and short-horizon congestion forecasts.
- **`FR-052`** `[CONFIRMED]` The system shall trigger configurable tiered alerts (`Advisory`, `Warning`, `Critical`) when thresholds, rate-of-change limits, or environmental hazards are breached, linked to standard operating playbooks.
- **`FR-053`** `[CONFIRMED]` The system shall provide structured incident management (create, classify, assign, dispatch, escalate, timeline, post-incident review).
- **`FR-054`** `[ASSUMPTION]` Privacy-by-design: raw biometric identification or facial recognition shall be **disabled by default** and excluded unless explicitly enabled under strict legal basis and jurisdiction-specific controls.

### 3.7 Interactive Event Digital Twin (`MOD-08`)
- **`FR-060`** `[CONFIRMED]` The system shall represent venues and temporary sites as versioned spatial models (2D floor plans initially; 3D extruded/mesh scenes progressively) containing zones, exits, gates, stages, booths, utilities, cameras, and medical stations.
- **`FR-061`** `[CONFIRMED]` The digital twin shall overlay live operational layers: zone occupancy heatmaps, queue lengths, active incidents, staff positions (consented/duty-hours only), asset states, and environmental readings.
- **`FR-062`** `[PROPOSED]` The digital twin shall support pre-event scenario simulation (e.g., ingress/egress surge, blocked exit, peak stage transition) to validate safety capacities before gates open.
- **`FR-063`** `[ASSUMPTION]` Users shall be able to import base venue maps via standard formats (GeoJSON, SVG, DXF/CAD export, image underlay) with coordinate calibration.

### 3.8 Multi-Agent AI Orchestration (`MOD-09`)
- **`FR-070`** `[CONFIRMED]` The platform shall provide a governed orchestration layer coordinating specialised domain agents:
  - Planning Agent
  - Scheduling & Optimisation Agent
  - Workforce & Dispatch Agent
  - Crowd Safety & Incident Agent
  - Participant Experience Agent
  - Sustainability & Analytics Agent
- **`FR-071`** `[CONFIRMED]` Each agent shall have an explicit tool allow-list, tenant/event scope, rate/token budget, memory boundary, and risk classification for actions (`Read-Only`, `Draft/Propose`, `Low-Risk Execute`, `Human-Approval Required`).
- **`FR-072`** `[CONFIRMED]` All agent runs shall be traceable: prompt/context references, tool calls, solver outputs, latency, token/model cost, and final human disposition.
- **`FR-073`** `[PROPOSED]` The orchestration layer shall support model-provider abstraction so tenants/platform can route tasks to appropriate frontier, lightweight, or private/self-hosted models.

### 3.9 Participant Experience Ecosystem (`MOD-10`)
- **`FR-080`** `[CONFIRMED]` Participants shall access personalised schedules, session reminders, live schedule changes, and venue announcements via responsive web and mobile clients.
- **`FR-081`** `[CONFIRMED]` The system shall provide venue wayfinding (including accessible step-free routes) and live wait-time/crowd-aware zone suggestions.
- **`FR-082`** `[ASSUMPTION]` The system shall support pluggable engagement modules per archetype: matchmaking/networking, live Q&A/polls, hackathon team formation & submissions, exhibitor discovery, and digital credentials/badges.
- **`FR-083`** `[PROPOSED]` The participant experience shall degrade gracefully under poor cellular connectivity (offline-cached agenda, venue map, and queued actions).

### 3.10 Real-Time Communication Infrastructure (`MOD-11`)
- **`FR-090`** `[CONFIRMED]` The system shall support multi-channel messaging: in-app real-time streams (WebSocket/SSE), mobile push notifications, email, SMS, and webhook/integration bridges (e.g., Slack, Teams, WhatsApp, radio dispatch gateways).
- **`FR-091`** `[CONFIRMED]` Senders shall target audiences dynamically by role, event, track, zone, ticket tier, or custom segment, with priority levels (`Routine`, `Operational`, `Emergency Override`).
- **`FR-092`** `[CONFIRMED]` Emergency broadcasts shall enforce high-priority delivery, multi-channel fallback, rate-limit exemption, acknowledgement tracking, and dual-confirmation governance where configured.
- **`FR-093`** `[ASSUMPTION]` All outbound communications shall respect localisation, user channel preferences (except legally mandated safety alerts), and delivery/bounce auditability.

### 3.11 Sustainability and Analytics Engine (`MOD-12`)
- **`FR-100`** `[CONFIRMED]` The system shall capture and calculate sustainability metrics: estimated attendee travel emissions, venue energy/generator usage, waste diversion rates, water consumption, and catering/material footprints.
- **`FR-101`** `[CONFIRMED]` The system shall expose configurable emission factor libraries with source attribution and version tracking.
- **`FR-102`** `[CONFIRMED]` The system shall provide operational, financial, engagement, and ESG dashboards plus structured exports (CSV, JSON, PDF reports) aligned to common reporting frameworks (e.g., ISO 20121 / GHG Protocol concepts).
- **`FR-103`** `[PROPOSED]` The engine shall identify actionable sustainability interventions (e.g., shuttle optimisation, off-peak HVAC alignment, food-waste forecasting) with estimated impact deltas.

---

## 4. Non-Functional Requirements (NFRs)

> [!IMPORTANT]
> Numerical targets below are `[PROPOSED]` baseline SLOs intended to guide architecture sizing and load testing. They should be confirmed against commercial SLA tiers prior to production launch.

| ID | Category | Requirement / Target | Status |
|---|---|---|---|
| `NFR-001` | **Availability** | Core control plane & planning APIs: **99.9%** uptime. Live Event Mode (active event window) critical paths (auth, comms, safety alerts, telemetry ingestion): **99.95%** (evolving to 99.99% multi-region). | `[PROPOSED]` |
| `NFR-002` | **API Latency** | Standard CRUD APIs: p95 `< 250 ms`, p99 `< 600 ms`. Real-time event fan-out (alert generated → client received): p95 `< 2 s`. Safety-critical alert dispatch trigger: p95 `< 1 s`. | `[PROPOSED]` |
| `NFR-003` | **Scalability** | Elastic horizontal scaling to support concurrent live events ranging from 500 to 250,000+ participants, ingesting spikes of 10,000+ telemetry events/sec across the platform. | `[PROPOSED]` |
| `NFR-004` | **Multi-Tenant Isolation** | Zero cross-tenant data leakage verified via automated integration & security test suites; logical isolation in Phase 1 with schema/database/cluster isolation tiers available for Enterprise/Gov. | `[CONFIRMED]` |
| `NFR-005` | **Security & Privacy** | TLS 1.3 in transit, AES-256 at rest, OWASP ASVS L2 baseline, secrets managed via KMS/Vault, PII minimisation, consent & data-principal rights aligned to **India's Digital Personal Data Protection (DPDP) Act 2023**, plus international readiness (GDPR right-to-erasure/export, SOC 2 Type II readiness). | `[CONFIRMED]` |
| `NFR-006` | **Data Residency** | Initial operational deployment pinned to **India** region(s), with tenant-level region pinning architecture ready for EU, US, APAC, and sovereign regions during international expansion. | `[CONFIRMED]` |
| `NFR-007` | **Reliability & Durability** | Zero loss of committed transactional data (RPO `< 1 min` for core DB, RTO `< 30 min` initially); idempotent async event processing; graceful degradation when AI providers or external APIs are down. | `[PROPOSED]` |
| `NFR-008` | **AI Safety & Governance** | Deterministic validation of all AI tool calls; prompt-injection defences for untrusted participant/vendor text; full audit trail of agent reasoning/actions; strict cost/token quotas per tenant. | `[CONFIRMED]` |
| `NFR-009` | **Accessibility & i18n** | WCAG 2.1 AA compliance for participant & public interfaces; full UTF-8, RTL readiness, timezone-aware scheduling (IANA TZ), and multi-language content support (including major Indian languages for initial launch). | `[ASSUMPTION]` |
| `NFR-010` | **Observability** | OpenTelemetry traces, structured JSON logs, RED/USE metrics, SLO burn-rate alerts, and AI quality/latency/cost dashboards from Phase 1. | `[CONFIRMED]` |
| `NFR-011` | **Maintainability** | Automated CI/CD, API backward-compatibility checks, versioned migrations, minimum test coverage gates, and ADR discipline. | `[CONFIRMED]` |
| `NFR-012` | **Offline Resilience** | Field volunteer and participant mobile experiences must preserve read access to essential schedules/maps and queue non-critical actions during transient network loss. | `[ASSUMPTION]` |

---

## 5. Major End-to-End User Journeys

### Journey 1: AI-Assisted Event Planning to Published Baseline
1. **Event Director (`USR-02`)** creates a new event edition from an archetype template (e.g., *International Conference, 3 days, 5,000 attendees*).
2. Provides goals, venue specs, budget ceiling, and constraints to the **Planning Agent**.
3. **AI Planning** generates a draft WBS, risk register, staffing demand curve, and high-level run-of-show grounded in tenant knowledge.
4. **Scheduler (`USR-04`)** invokes the **Optimisation Engine** to generate a conflict-free room/track/speaker schedule and resolves flagged infeasibilities.
5. **Director** reviews diffs, approves baseline, and locks the published schedule (immutable snapshot + version increment).

### Journey 2: Workforce Rostering & Live Task Dispatch
1. **Coordinator (`USR-05`)** imports volunteer pool, certifications, and availability windows.
2. Workforce module generates shifts matching zone-level demand (linked to Digital Twin zones and schedule peaks).
3. Volunteers accept shifts and check in on event day via QR/mobile app.
4. During peak ingress, an operator assigns a spillover queue task; nearby idle stewards receive a push dispatch, accept, and update status live.

### Journey 3: Live Crowd Spike & Safety Intervention (Human-in-the-Loop)
1. **Crowd Intelligence (`MOD-07`)** detects Zone B entrance exceeding 85% safe density with rising inflow velocity.
2. **Digital Twin (`MOD-08`)** highlights Zone B amber/red and estimates queue spill time.
3. **Crowd Safety Agent (`MOD-09`)** compiles a recommended response playbook: *divert incoming attendees to Gate C, dispatch 4 stewards, issue advisory push notification*.
4. **Safety Commander (`USR-03`)** reviews the recommendation, modifies recipient scope if needed, and clicks **Approve**.
5. **Comms (`MOD-11`)** sends dispatch tasks to stewards and wayfinding advisory to affected participants; **Audit Log** records sensor trigger, agent proposal, human approval, and delivery receipts.

### Journey 4: Live Disruption & Minimal-Perturbation Re-Scheduling
1. Keynote speaker flight is delayed 90 minutes.
2. **Scheduler (`USR-04`)** enters disruption constraint; **Optimisation Engine** computes minimal-change alternatives (swap slot, move track, extend buffer).
3. Director approves Option B; **Comms** automatically notifies affected speakers, AV crew, volunteers, and subscribed participants. **Digital Twin** and **Participant App** update in real time.

### Journey 5: Post-Event Intelligence & Sustainability Audit
1. After event close, **Event Intelligence (`MOD-03`)** reconciles attendance, incident response times, schedule adherence, and feedback sentiment.
2. **Sustainability Engine (`MOD-12`)** aggregates energy, waste, and transit data against versioned emission factors to compute total CO₂e and per-attendee intensity.
3. **Sustainability Officer (`USR-09`)** exports a verifiable ESG + operational debrief report, and approved learnings feed back into the tenant's Intelligence store for the next event edition.

---

## 6. Resolved & Remaining Product Questions

### Resolved Decisions (`[CONFIRMED]`)
1. **First Beachhead Archetype:** University festivals, hackathons, technical events, and conferences (while keeping the domain model universal for all 7 archetypes long-term).
2. **Ticketing & Payments Scope:** Use external payment gateway integrations only; do not build an independent payment processing system.
3. **Launch Region & Privacy Regime:** Initial operational focus is **India** (designed for **India's DPDP Act** compliance), with architecture ready for international privacy regimes (e.g., GDPR) and multi-region expansion.
4. **Digital Twin Initial Fidelity:** 2D/2.5D spatial capabilities initially, kept extensible for advanced 3D rendering using **Three.js**.
5. **Mobile Strategy:** **PWA-first** approach, with native iOS/Android applications retained as a future extension.

### Remaining Open Product Questions (Require Validation)
1. **Managed Auth Vendor Selection:** Which specific managed OIDC provider best fits India latency, pricing, and DPDP data-processing terms (see `ADR-010`)?
2. **Payment Gateway Launch Partner:** Which primary India-ready gateway(s) (e.g., Razorpay, Stripe, Cashfree) should be implemented first via `MOD-13`?
3. **SMS / WhatsApp Provider (India):** Confirm DLT-compliant SMS and WhatsApp Business API provider for `MOD-11` operational and emergency notifications.
4. **Commercial SLA Tiers:** Finalise formal uptime/SLO commitments for Standard vs. Enterprise/University tiers (`NFR-001`, `NFR-002`).
5. **AI Provider Data Residency & ZDR:** Confirm approved LLM/embedding providers supporting zero-data-retention (ZDR) and India/regional processing commitments.
