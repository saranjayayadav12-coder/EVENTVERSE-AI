# Product Experience Architecture — EVENTVERSE AI

**Version:** 0.4.0-experience-architecture
**Last Updated:** 2026-12-28
**Status:** `[PROPOSED]` UX & Product Design Baseline (No UI Components Implemented)

> [!IMPORTANT]
> This is an **architecture and documentation deliverable only**. No frontend components, application logic, dashboards, or dependencies were created. All recommendations align strictly with `ADR-001`–`ADR-020`, `MOD-01`–`MOD-13`, and the existing `apps/web-pwa` foundation (`React 19`, `TypeScript`, `Vite`, `React Router 7`, `PWA`, CSS custom-property tokens).

---

## 1. Document Set

| Document | Scope |
|---|---|
| [ROLE_EXPERIENCE_ARCHITECTURE.md](file:///c:/EVENTVERSE-AI/docs/experience/ROLE_EXPERIENCE_ARCHITECTURE.md) | 13 user roles (Platform, Organisation, Event, Zone/Shift scopes), permissions, dashboards, workflows, and access/denial boundaries. |
| [INFORMATION_ARCHITECTURE.md](file:///c:/EVENTVERSE-AI/docs/experience/INFORMATION_ARCHITECTURE.md) | Complete navigation hierarchy across 16 application areas, Mermaid sitemap, and recommended role-adaptive shell model. |
| [USER_JOURNEYS.md](file:///c:/EVENTVERSE-AI/docs/experience/USER_JOURNEYS.md) | 17 detailed end-to-end journeys covering onboarding, AI planning, live ops, crowd safety, incidents, comms, participant experience, and ESG closeout. |
| [SCREEN_INVENTORY.md](file:///c:/EVENTVERSE-AI/docs/experience/SCREEN_INVENTORY.md) | Screen inventory organised by product area with IDs, components, states (`loading`/`empty`/`error`), permissions, and device support. |
| [DESIGN_AND_ACCESSIBILITY.md](file:///c:/EVENTVERSE-AI/docs/experience/DESIGN_AND_ACCESSIBILITY.md) | Visual identity, tokens, light/dark themes, dataviz rules, responsive matrix, and **WCAG 2.2 AA** + emergency-alert accessibility standards. |

---

## 2. Core Experience Recommendation: One Role-Adaptive PWA Shell

Rather than building 13 fragmented applications, EVENTVERSE AI uses **one unified, role-adaptive PWA (`apps/web-pwa`)** (`ADR-009`, `ADR-014`) with **three distinct layout shells** mapped to the existing route foundations (`/organiser`, `/participant`, `/admin`):

1. **Command & Workspace Shell (`/organiser/*`, `/admin/*`)** — Desktop/laptop-first collapsible left sidebar + top context bar (tenant/event switcher, live-mode indicator, global command palette, alerts, theme toggle). Used by Platform Admins, Org Admins, Directors, Operations, Venue, Workforce, Safety, and Medical roles.
2. **Field & Crew Shell (`/workforce/field/*`)** — Touch-first mobile bottom-tab shell inside the same PWA for Staff/Volunteers, optimised for one-handed QR check-in, task acknowledgement, and rapid incident reporting.
3. **Participant & Contributor Shell (`/participant/*`, `/contributor/*`)** — Mobile-first consumer-grade companion shell for Attendees, Speakers/Guests, and Vendors/Exhibitors.

*(A separate static marketing site may be added later for public SEO without adding SSR server complexity to `apps/web-pwa` per `ADR-014`.)*

---

## 3. Non-Negotiable Experience Principles

1. **AI vs. Deterministic Clarity:** Every AI-generated artefact (plan, brief, risk, playbook, insight) carries an explicit **`[AI Proposal]`** label, source citations, assumptions, and review status. Deterministic outputs (**Google OR-Tools** schedules, sensor headcounts, emission math, threshold alerts) carry **`[System Verified]`** / solver metadata so operators never confuse probabilities with facts.
2. **Human-in-the-Loop Safety Gates:** Critical actions (emergency broadcasts, zone closures, crowd diversions, major schedule swaps) **always** require explicit human approval, role verification, and audit logging.
3. **Calm Under Pressure:** Live command views suppress visual noise during normal state, surface actionable tiered alerts (`Advisory`, `Warning`, `Critical`), and pair colour with text/iconography.
4. **India-First, Globally Ready:** Design for **India DPDP Act 2023** consent transparency (including under-18 student/university event notices), `Asia/Kolkata` + arbitrary IANA timezones, and future Indic/RTL localisation.

---

## 4. Explicit UX Assumptions & Open Decisions

- **`[ASSUMPTION]`** Initial pilot events are **university festivals, hackathons, technical events, and conferences** in India; screens prioritise those workflows while preserving universal archetype extensibility.
- **`[ASSUMPTION]`** Authentication screens (`/auth/*`) will delegate identity flows to the **managed OIDC provider (`ADR-010`, AWS Cognito `ap-south-1` proposed)** behind `MOD-01`; no custom password-reset UI is designed here beyond redirect/callback states.
- **`[ASSUMPTION]`** External payment checkout uses hosted/embedded gateway redirection (`ADR-011`, `Razorpay` proposed); EVENTVERSE AI does not design raw card-entry forms.
- **`[PROPOSED]`** Offline capability in early phases covers read-only cached event shell/agenda/maps; offline write queueing for field staff requires explicit conflict UX in Phase 4.
- **`[OPEN UX DECISION]`** Whether Speakers/Guests and Vendors/Exhibitors share a single `/contributor` portal route or separate `/speaker` and `/vendor` tabs inside the workspace shell.
- **`[OPEN UX DECISION]`** Final brand mark and PNG PWA raster icon assets (`192x192`, `512x512`).

---

## 5. Consolidated Module UX Traceability Matrix (`MOD-01`–`MOD-13`)

| Module ID | Module Name | Responsible Roles | Related Journeys | Related Screen IDs | Primary User Capabilities | Backend-Only Responsibilities | Coverage Status | Outstanding Gaps |
|---|---|---|---|---|---|---|---|---|
| `MOD-01` | Identity, Access & Multi-Tenancy | `A`, `B`, `C` (delegation) | J1, J2, J8, J15, J17 | `AUTH-01`, `AUTH-02`, `ORG-02`, `ADM-01`, `SET-01`, `PRT-04` | SSO sign-in, workspace switching, RBAC/delegation, DPDP consent & DSAR queue, audit viewing | OIDC token verification, PostgreSQL RLS enforcement, immutable ledger storage | Covered | Dedicated MFA step-up / session-expired UI states |
| `MOD-02` | Event Core Domain | `B`, `C`, `D`, `F`, `K`, `L`, `M` | J2–J6, J8–J11, J14, J15, J17 | `PUB-02`, `ORG-01`, `EVT-01..02`, `PLN-04..06`, `VEN-01`, `CON-01`, `PRT-02`, `PRT-04` | Event creation, lifecycle promotion, program/sessions, rooms/assets, registrations, contributor profiles | Canonical schema validation, lifecycle state guards, archive snapshotting | Covered | Archetype-specific form fields (hackathon/sports) |
| `MOD-03` | Event Intelligence Engine | `B`, `C`, `D` | J3, J10, J16 | `ORG-01`, `EVT-01`, `PLN-01`, `INT-01`, `ESG-01` | Knowledge docs upload, grounded RAG Q&A, readiness & anomaly feeds, intra-tenant benchmarks | Document chunking, `pgvector` embeddings, hybrid search, anomaly scoring | Covered | Benchmark visual comparison spec |
| `MOD-04` | AI Event Planning & Management | `C`, `D`, `E`, `L`, `M` | J2–J4, J10, J11 | `EVT-01..02`, `PLN-01..03`, `PLN-05`, `OPS-01`, `CON-01` | AI planning brief review, WBS/milestones, budget & risk ledger, run-of-show cues | DAG validation, diff persistence, approval state transitions | Covered | Budget multi-currency UX details |
| `MOD-05` | Scheduling & Resource Optimisation | `D`, `E`, `F`, `G` | J6, J7, J11 | `PLN-04`, `TWN-02`, `WRK-01` | Constraint entry, solver trigger, conflict explanation review, schedule publish, what-if diff | Google OR-Tools CP-SAT/MIP compilation & async solver workers | Covered | Visual conflict-graph UX refinement |
| `MOD-06` | Workforce & Volunteer Management | `E`, `G`, `I`, `J` | J5, J7, J10–J13, J15, J16 | `OPS-01`, `SAF-02..03`, `WRK-01..03` | Staff directory/certs, shift rostering, QR check-in, task ack/dispatch, redeployment | Labour rule validation, certification expiry blocking, shift conflict checks | Covered | Offline field-write conflict UX (Phase 4) |
| `MOD-07` | Crowd Intelligence & Safety | `E`, `H`, `I`, `J` | J10, J12, J13, J15–J17 | `EVT-01`, `OPS-01`, `TWN-01`, `SAF-01..03`, `WRK-03`, `PRT-03` | Density/queue monitoring, tiered alerts, SOP incident command, medical triage, manual entry | Streaming ingestion, hysteresis alert engine, short-horizon forecasting, privacy filter | Covered | Sensor calibration admin UI |
| `MOD-08` | Interactive Event Digital Twin | `E`, `F`, `H`, `I`, `J`, `K`, `M` | J5, J6, J10–J13, J17 | `OPS-01`, `TWN-01..02`, `SAF-03`, `VEN-01`, `PRT-03` | Map/CAD import, zone editing, 2D/2.5D live overlays, scenario simulation, step-free wayfinding | PostGIS geometry validation, routing graph engine, simulation compute (`Three.js` later) | Covered | `Three.js` 3D camera controls (Phase 4) |
| `MOD-09` | Multi-Agent AI Orchestration | `A`, `B`, `C`, `D`, `E`, `H` | J3, J12, J13 | `EVT-02`, `PLN-01`, `AIA-01`, `ADM-01` | Review pending human approval gates, inspect tool traces, token/cost caps | Provider-agnostic Model Gateway, tool allow-lists, prompt-injection guardrails, eval harness | Covered | Dedicated token-budget exceeded modal UX |
| `MOD-10` | Participant Experience Ecosystem | `K` | **J17** | `PRT-01..04` | Now/Next feed, schedule bookmarks, accessible wayfinding, Q&A/polls, QR badge, DPDP prefs | Offline bundle packaging, matchmaking ranking, engagement plugin state | **Covered** *(resolved by J17)* | Hackathon submission/leaderboard sub-views |
| `MOD-11` | Real-Time Communication Infrastructure | `D`, `E`, `G`, `H`, `I`, `J`, `K`, `L` | J1, J7–J9, J11–J14, J17 | `OPS-01..02`, `SAF-02..03`, `WRK-02..03`, `PRT-01`, `SET-01` | Targeted broadcasts, emergency override gate, delivery/ack receipts, template/channel config | WebSocket/SSE broker, NATS fan-out, provider fallback routing, DLT enforcement | Covered | Broadcast acknowledgement drill-down view |
| `MOD-12` | Sustainability & Analytics Engine | `B`, `C` (+ ESG Officer) | J16 | `ORG-01`, `ESG-01` | Activity data entry, emission factor selection, KPI dashboards, PDF/CSV/JSON exports | Deterministic CO₂e calculator, versioned factor registry, report generation workers | Covered | Dedicated ESG Officer role mapping in Phase 5 |
| `MOD-13` | Platform Integration Hub | `A`, `B`, `D`, `M` | J1, J8, J9, J14, J17 | `PLN-06`, `CON-01`, `SET-01` | Connect payment/ticketing/SMS/WA/Email adapters, webhook logs, manual resync | HMAC signing/verification, idempotent webhook ingestion, retry/DLQ workers | Covered | Self-service webhook replay detail UI |
