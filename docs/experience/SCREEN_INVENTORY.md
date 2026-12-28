# Screen Inventory — EVENTVERSE AI

**Version:** 0.4.0-experience-architecture
**Status:** `[PROPOSED]` — Blueprint Only (No Screens Implemented Yet)

> [!NOTE]
> Every screen specifies **Loading**, **Empty**, and **Error** states (all HTTP errors render RFC 9457 `ProblemDetails` with `correlation_id`). Device support legend: **`D`** = Desktop (`>=1024px`), **`T`** = Tablet (`768–1023px`), **`M`** = Mobile (`<768px`).

---

## 1. Public & Authentication (`PUB`, `AUTH`)

| ID | Screen Name | Purpose | Roles | Key UI Components | Interactions | Data & Modules | States & Permissions | Device |
|---|---|---|---|---|---|---|---|---|
| `PUB-01` | Platform Overview | Entry route & workspace selector | All / Public | Brand header, workspace cards, status badges | Navigate to workspace, toggle theme | App config (`router`) | Static / N/A / 404 fallback; Public | D/T/M |
| `PUB-02` | Public Event Discovery *(future)* | Browse published events & DPDP notices | Public, Attendee | Search, filter chips, event cards | Search, filter, select event, open external registration | Public `MOD-02` | Skeleton cards / No matching events / Retry banner; Public read-only | D/T/M |
| `AUTH-01` | Sign-In / OIDC Redirect | Initiate managed OIDC login (`ADR-010`) | All | Brand card, SSO/email trigger, privacy notice | Initiate OIDC redirect, retry callback | `MOD-01` | Redirect spinner / N/A / Provider error + retry; Pre-auth | D/T/M |
| `AUTH-02` | Workspace & Role Selector | Switch tenant, event, or active role | Multi-role users | Org/event cards, scope badges | Select tenant/event, switch active role | `MOD-01`, `MOD-02` | Skeleton list / No assigned orgs (contact admin) / 403 card; Authenticated | D/T/M |

---

## 2. Organisation & Event Workspaces (`ORG`, `EVT`)

| ID | Screen Name | Purpose | Roles | Key UI Components | Interactions | Data & Modules | States & Permissions | Device |
|---|---|---|---|---|---|---|---|---|
| `ORG-01` | Organisation Portfolio Home | Multi-event KPIs, upcoming live alerts, ESG rollup | Org Admin, Owner | KPI strip, event table, quick Create button | Search/sort events, navigate to event, trigger Create Event | `MOD-01`–`03`, `MOD-12` | Skeleton / First-event onboarding checklist / RFC 9457 banner; Org scope | D/T |
| `ORG-02` | Team, Roles & DPDP Log | Manage members, RBAC invites, consent/DSAR queue | Org Admin | Member table, invite modal, audit/DSAR tabs | Invite, edit/revoke role, create/revoke delegation, filter audit/DSAR, export log | `MOD-01` | Skeleton / Only you (invite CTA) / Conflict/403; Org Admin only | D/T |
| `EVT-01` | Event Overview & Readiness | Readiness score, lifecycle controls, key blockers | Owner, Organiser, Ops | Readiness ring/list, milestone bar, `Live` promotion gate | Review gaps, approve readiness gate, promote/close lifecycle | `MOD-02`–`04`, `MOD-07` | Skeleton / New draft checklist / Stale warning; Event scope | D/T/M (read) |
| `EVT-02` | Create Event Wizard | Template or AI-brief event creation | Org Admin, Owner, Organiser | Archetype cards, form fields, AI brief toggle | Select template, fill constraints, toggle AI brief, create draft | `MOD-02`, `MOD-04`, `MOD-09` | Submitting spinner / N/A / Inline validation + quota notice; Org/Event creator | D/T |

---

## 3. Organiser Control Centre (`PLN`)

| ID | Screen Name | Purpose | Roles | Key UI Components | Interactions | Data & Modules | States & Permissions | Device |
|---|---|---|---|---|---|---|---|---|
| `PLN-01` | AI Planning Brief & Proposals | Draft/review **`[AI Proposal]`** WBS, risks, timelines | Owner, Organiser | Prompt input, side-by-side diff cards, citations, Approve/Reject | Submit brief, inspect citations, edit, approve/reject proposals | `MOD-03`, `MOD-04`, `MOD-09` | Streaming/thinking state / Enter brief prompt / LLM fallback banner; Event Organiser/Owner | D/T |
| `PLN-02` | WBS & Milestones Board | Track tasks, DAG dependencies, critical path | Owner, Organiser | Table/board toggle, dependency badges, owner filter | Create/edit task, filter by owner/status, drag-and-drop status column | `MOD-04` | Skeleton / Create first milestone / Save conflict retry; Event Organiser/Owner | D/T |
| `PLN-03` | Budget & Risk Register | Cost lines, variance, permits, risk mitigations | Owner, Organiser | Summary KPIs, editable ledger, risk matrix | Create/edit budget line, filter risks, approve ceiling override, export CSV | `MOD-04` | Skeleton / Empty budget prompt / Ceiling breach alert; Owner approves | D/T |
| `PLN-04` | Schedule & Optimisation Studio | Manage sessions, run **OR-Tools**, inspect diffs | Organiser, Scheduler, Venue | Timetable grid, constraint panel, conflict explainer, Publish btn | Create/edit session, set constraints, run solver, compare diff, publish snapshot | `MOD-02`, `MOD-05` | Solver progress bar / Add sessions first / Infeasibility report; Event Scheduler/Organiser | **D** (T read) |
| `PLN-05` | Run-of-Show Cue Sheet | Minute-by-minute live cue timeline | Organiser, Ops | Chronological cue table, room/owner tags, live tick | Create/reorder cue, mark cue ready/live/done, filter by room | `MOD-04`, `MOD-02` | Skeleton / Import from schedule CTA / Sync error banner; Event Organiser/Ops | D/T/M (read) |
| `PLN-06` | Registrations & Tickets | Reconcile external gateway sign-ups & tiers | Organiser, Owner | Tier caps, attendee table, sync-lag badge, CSV fallback | Configure tier cap, search/filter attendees, trigger resync, export CSV | `MOD-02`, `MOD-13` | Skeleton / Connect gateway CTA / Webhook mismatch alert; Event Organiser/Owner | D/T |

---

## 4. Live Operations, Digital Twin, Crowd Safety (`OPS`, `TWN`, `SAF`)

| ID | Screen Name | Purpose | Roles | Key UI Components | Interactions | Data & Modules | States & Permissions | Device |
|---|---|---|---|---|---|---|---|---|
| `OPS-01` | Operations Command Centre | Unified live status board & escalation hub | Ops, Safety, Medical, Owner | Alert ticker, mini-map, active incidents, crew readiness | Acknowledge alert, select incident, jump to zone/dispatch | `MOD-04`, `MOD-06`–`08`, `MOD-11` | Live shimmer / Pre-live standby / **Stale WS** banner; Live Ops roles | **D** (T compact) |
| `OPS-02` | Comms & Broadcast Composer | Targeted push/SMS/email/WhatsApp & emergency alerts | Ops, Safety, Organiser | Segment builder, channel matrix, preview, MFA confirm gate | Filter audience segment, compose/select template, preview, confirm & send | `MOD-02`, `MOD-11` | Sending status / Past broadcasts list / DLT missing error; MFA gate for Emergency | D/T |
| `TWN-01` | Interactive Digital Twin (2D/2.5D) | Live spatial overlays & future **Three.js** 3D view | Ops, Venue, Safety, Medical | MapLibre/deck.gl canvas, layer toggles, zone drawer | Pan/zoom, toggle layers, select zone, inspect live stats | `MOD-08`, `MOD-07`, `MOD-06` | Map tile skeleton / Upload floor plan CTA / Tile error fallback; Event Ops/Venue/Safety | **D** (T pan/zoom) |
| `TWN-02` | Scenario Simulator | Pre-event ingress/egress & blocked-exit simulations | Venue, Safety, Ops | Scenario controls, flow heatmap replay, bottleneck list | Configure blocked exit/surge, run simulation, scrub replay timeline | `MOD-08`, `MOD-05` | Simulation running / Select baseline map / Solver error; Event Venue/Safety/Ops | **D** only |
| `SAF-01` | Crowd Occupancy & Forecast Matrix | Real-time zone density, velocity, queue wait, forecasts | Safety, Ops | Zone table, sparklines, severity badges, feed-health dot | Sort/filter zones, configure alert threshold, enter manual headcount | `MOD-07` | Skeleton / No sensors connected (manual entry) / **`UNKNOWN` stale state**; Safety/Ops | D/T |
| `SAF-02` | Incident Command Detail | Timeline, SOP checklist, responders, approvals | Safety, Ops, Medical | Severity header, playbook steps, dispatch log, Resolve gate | Triage severity, assign responder, check SOP step, approve escalation, resolve | `MOD-06`, `MOD-07`, `MOD-11` | Skeleton / N/A / Failed dispatch escalation banner; Safety/Ops/Medical | D/T/M |
| `SAF-03` | Medical Response Queue | Triage & dispatch medical-only incidents | Medical Coord, Safety (summary) | Priority queue, medic roster, station load | Triage medical alert, assign nearest medic, update transport/handoff status | `MOD-06`, `MOD-07`, `MOD-08` | Skeleton / All clear / Dispatch error retry; **strict medical privacy** | D/T/M |

---

## 5. Workforce, Venue & Contributor (`WRK`, `VEN`, `CON`)

| ID | Screen Name | Purpose | Roles | Key UI Components | Interactions | Data & Modules | States & Permissions | Device |
|---|---|---|---|---|---|---|---|---|
| `WRK-01` | Workforce Roster & Directory | Profiles, certs, shift demand, rule-compliant roster | Workforce Mgr | Staff table, cert status badges, shift grid, Publish | Import CSV, edit profile/cert, assign shift, generate/publish roster | `MOD-06`, `MOD-05` | Skeleton / Import volunteers CTA / Cert-expiry warning; Workforce Mgr | **D**/T |
| `WRK-02` | Live Dispatch Board | Assign tasks, track acks, redeploy nearby crew | Workforce Mgr, Ops | Task lanes, idle-crew filter, escalation timer | Create task, drag/assign to crew, filter idle crew, redeploy | `MOD-06`, `MOD-11` | Skeleton / No active tasks / Push failure SMS fallback; Workforce Mgr/Ops | D/T |
| `WRK-03` | Field Crew Mobile Home | One-handed shifts, QR check-in, tasks, Report Incident | Staff / Volunteer | Bottom tabs, shift card, task ack buttons, big Report btn | Scan QR check-in/out, accept/complete task, view zone map, report incident | `MOD-06`, `MOD-07`, `MOD-11` | Offline cache banner / No upcoming shift / Retry queue; Active shift self | **M**-first |
| `VEN-01` | Venues, Assets & CAD Importer | Manage rooms, capacities, AV inventory, GeoJSON/SVG import | Venue Mgr | Venue list, upload/calibrate canvas, asset ledger | Create/edit venue, upload floor plan, draw/tag zones, manage assets | `MOD-02`, `MOD-08` | Upload progress / Add first venue / Invalid geometry highlight; Venue Mgr | **D**/T |
| `CON-01` | Contributor Portal *(Speaker/Vendor)* | Manage bio/deck/slot or booth/load-in/COI docs | Speaker, Vendor | Task checklist, file uploader, timing card, notices | Edit own profile, upload deck/COI, confirm slot/dock window | `MOD-02`, `MOD-04`, `MOD-13` | Skeleton / No assignments / Upload size/type error; Assigned self only | D/T/M |

---

## 6. Intelligence, AI Agents, Sustainability & Admin (`INT`, `AIA`, `ESG`, `ADM`, `SET`)

| ID | Screen Name | Purpose | Roles | Key UI Components | Interactions | Data & Modules | States & Permissions | Device |
|---|---|---|---|---|---|---|---|---|
| `INT-01` | Event Intelligence & RAG Search | Knowledge library, grounded Q&A, anomaly feed | Owner, Organiser, Org Admin | Search bar, cited answer panel, doc list, KPI trends | Upload/delete docs, search/ask question, inspect citations, filter anomalies | `MOD-03` | Searching / Upload docs CTA / No citations found warning; Event/Org scoped | D/T |
| `AIA-01` | AI Agent Approvals & Trace Log | Review pending human gates, inspect tool traces & cost | Owner, Organiser, Ops, Org Admin | Approval queue, diff preview, token/cost bar, tool log | Inspect diff/trace, approve/reject action, configure agent policy/cap | `MOD-09` | Skeleton / Zero pending approvals / Agent budget cap banner; Approver/Admin | D/T |
| `ESG-01` | Analytics & Sustainability Studio | KPIs, CO₂e calculator, emission factors, PDF/CSV export | Owner, ESG Officer, Org Admin | Metric cards, stacked bar charts, factor table, Export | Enter/edit activity data, select factor version, filter KPIs, export PDF/CSV/JSON | `MOD-12`, `MOD-03` | Skeleton / Enter activity data / **`Partial Estimate` flag**; Owner/ESG/Org Admin | D/T |
| `ADM-01` | Platform Admin Console | Tenant lifecycle, SLOs, quotas, feature flags, audit | Platform Admin | Tenant table, health status, quota sliders, audit viewer | Provision/suspend tenant, adjust quotas/flags, filter audit log | `MOD-01`, `MOD-09` (metrics) | Skeleton / No tenants / Strict audited access warning; Platform Admin only | **D** only |
| `SET-01` | Integrations & Settings | Payment/SMS/WA/Email adapters, webhooks, SSO, DPDP | Org Admin, Owner | Connector cards, webhook delivery logs, DPDP settings | Configure/save connector, test webhook, configure SSO/retention, view delivery log | `MOD-01`, `MOD-11`, `MOD-13` | Skeleton / Connect first gateway / Test-ping failure; Org/Event Admin | D/T |

---

## 7. Participant Experience (`PRT` — Mobile-First PWA)

| ID | Screen Name | Purpose | Roles | Key UI Components | Interactions | Data & Modules | States & Permissions | Device |
|---|---|---|---|---|---|---|---|---|
| `PRT-01` | Participant Home (Now / Next) | Personalised live feed, reminders, next session | Participant | Now/Next cards, alert banner, quick QR badge | Navigate to session/map/badge, dismiss/acknowledge alerts | `MOD-10`, `MOD-11` | Skeleton / Browse sessions CTA / Offline cached indicator; Public/Registered self | **M**-first |
| `PRT-02` | Program Explorer & My Schedule | Filter tracks, bookmark, conflict hints | Participant | Search, track chips, session cards, bookmark toggle | Search, filter tracks, bookmark/remove session, toggle My Schedule | `MOD-02`, `MOD-10` | Skeleton / No matches / Offline read-only notice; Public/Registered self | **M**-first |
| `PRT-03` | Venue Map & Accessible Wayfinding | Indoor map, step-free routes, live wait times | Participant | Interactive map, route toggle (`Step-free`), zone busyness | Search destination, toggle step-free route, switch to text directions | `MOD-08`, `MOD-10` | Map skeleton / Map unavailable fallback text list / Offline static; Public/Registered | **M**-first |
| `PRT-04` | Engagement & Ticket/Badge | Q&A, polls, hackathon hub, QR credential, DPDP prefs | Participant | Tabbed modules, high-contrast QR, consent toggles | Submit Q&A, vote in poll, display QR badge, grant/decline DPDP consents | `MOD-02`, `MOD-10`, `MOD-01` | Skeleton / No active polls / Queued action notice; Self-scoped only | **M**-first |
