# Role Experience Architecture — EVENTVERSE AI

**Version:** 0.4.0-experience-architecture
**Status:** `[PROPOSED]` — Aligned with `MOD-01` RBAC + ABAC & `PRODUCT_REQUIREMENTS.md`

---

## 1. Permission Scope Hierarchy

Access is strictly **default-deny** and scoped across four hierarchical levels (`ADR-003`):

```text
Platform Scope   (internal SaaS operators; zero routine tenant PII access)
  └── Organisation / Tenant Scope   (tenant-isolated via PostgreSQL RLS)
        └── Event Edition Scope     (active edition lifecycle & budget boundaries)
              └── Zone / Shift Scope (physical Digital Twin zone + active duty window)
```

- **No separate apps per role.** A single user holding multiple roles (e.g., *Student Organiser* who is also an *Event Participant*) switches context cleanly via the Workspace/Role Switcher without re-authenticating.

---

## 2. Detailed Role Definitions (13 Roles)

| Role | Scope | Primary Objectives | Permissions / Boundaries | Main Dashboard | Frequent Workflows | Relevant Modules | **May Access** | **Must NOT Access** |
|---|---|---|---|---|---|---|---|---|
| **A. Platform Administrator** | Platform | Tenant provisioning, reliability, quota/abuse governance | Create/suspend tenants, feature flags, platform telemetry; **no routine tenant PII** | Platform Health & Tenant Ops | Tenant onboarding, plan limits, audit review, incident triage | `MOD-01`, `MOD-09` (cost/quota), `MOD-13` | Tenant metadata, SLOs, error rates, aggregate AI usage | Unmasked attendee/staff PII, tenant event contents (unless audited break-glass) |
| **B. Organisation Administrator** | Organisation | Governance, SSO, brand, billing, portfolio oversight | Manage org users, roles, DPDP policies, integrations, billing/quotas across org events | Organisation Portfolio Home | Invite directors, configure SSO/gateways, review audit log & ESG rollups | `MOD-01`, `MOD-02`, `MOD-03`, `MOD-12`, `MOD-13` | All org events, org audit logs, consent/DSAR queue, connector keys | Other tenants' data, internal platform secrets |
| **C. Event Owner** | Event | Strategic outcome, budget approval, risk sign-off, ROI | Final approval on baseline plans, budgets, emergency overrides, publish gates | Executive Event Brief | Approve AI plan baseline, review budget vs. actual, post-event debrief | `MOD-02`, `MOD-03`, `MOD-04`, `MOD-12` | Full single-event KPIs, financials, risk register, ESG summary | Org-wide billing/SSO, other unrelated events |
| **D. Event Organiser** | Event | Plan, schedule, coordinate tracks, publish updates | Create/edit WBS, draft schedules, manage sessions/speakers, send operational comms | Organiser Control Centre | AI event brief → WBS, schedule solver runs, disruption diffs, announcements | `MOD-02`–`MOD-05`, `MOD-09`–`MOD-11` | Event plans, schedules, speaker/vendor details, participant counts | Raw payment keys, emergency override without dual-approval, other events |
| **E. Event Operations Manager** | Event | Execute live run-of-show, resolve bottlenecks, coordinate teams | Live cue execution, zone alerts, task dispatch, incident escalation, minor schedule swaps | Operations Command Centre (Live) | Monitor live readiness, acknowledge warnings, dispatch crew, manage incidents | `MOD-04`–`MOD-08`, `MOD-11` | Live Digital Twin, active incidents, shift rosters, run-of-show, comms | Org billing, long-term financial contracts, unconsented off-duty tracking |
| **F. Venue Manager** | Event / Venue | Spatial accuracy, capacities, assets, utilities, dock/load-in | Edit floor plans/zones/gates, manage room capacities & AV inventory, approve load-in | Venue & Resource Workspace | Import CAD/GeoJSON, calibrate zones, assign rooms/assets, track turnarounds | `MOD-02`, `MOD-05`, `MOD-08` | Spatial model, exits, capacities, equipment, vendor load-in slots | Attendee PII, medical logs, financial budgets, AI agent system prompts |
| **G. Workforce Manager** | Event | Recruit, verify certifications, roster, track live attendance | Manage staff/volunteer profiles, publish shifts, approve swaps, redeploy staff | Workforce Workspace | Import volunteers, generate rosters, monitor check-ins, fill no-show gaps | `MOD-06`, `MOD-05`, `MOD-11` | Staff profiles, skills, certifications, shift hours, attendance, task status | Attendee payment records, executive budgets, unrelated org settings |
| **H. Security and Safety Officer** | Event / Zone | Prevent crowd surges, enforce SOPs, lead safety response | View density/flow telemetry, manage safety incidents, trigger/approve `Critical` alerts | Crowd Safety & Command View | Monitor zone heatmaps, review AI safety proposals, approve diversions, post-incident log | `MOD-07`, `MOD-08`, `MOD-09`, `MOD-11` | Live density/queues, CCTV-derived counts (anonymised), exits, incidents, guard dispatch | Payment/sponsor deals, raw biometric IDs (disabled by default), marketing data |
| **I. Medical Response Coordinator** | Event / Zone | Triage & dispatch medical teams, track medical-station load | View/manage medical-tagged incidents only, dispatch certified medics, log response times | Medical Response Queue | Receive medical alerts, assign nearest medic, track transport/handoff status | `MOD-06`, `MOD-07`, `MOD-08`, `MOD-11` | Medical incidents, medic locations (duty-hours), medical stations, emergency routes | Non-medical financials, speaker/sponsor records, general attendee messaging |
| **J. Staff Member / Volunteer** | Zone / Shift | Execute assigned shifts & tasks cleanly on mobile | Check in/out, view own shifts/zone map, accept/update tasks, submit incident reports | Field Crew Mobile Home | QR shift check-in, acknowledge dispatch, complete checklist, flag hazard | `MOD-06`, `MOD-07` (submit), `MOD-08` (read), `MOD-11` | Own shifts, assigned zone map, assigned tasks, briefing docs, team channel | Other volunteers' private contacts, budgets, full attendee directory, global broadcasts |
| **K. Event Participant / Attendee** | Event (Self) | Discover sessions, navigate venue, receive live updates | Read public/registered agenda, bookmark, opt-in Q&A/polls/matchmaking, manage DPDP consent | Participant Mobile Home | Personalise schedule, accessible wayfinding, live alerts, feedback/QR badge | `MOD-02` (self), `MOD-08` (public map), `MOD-10`, `MOD-11` | Public event info, own ticket/badge, own bookmarks, live wait-times, public routes | Internal ops, other attendees' private data, staff locations, incidents |
| **L. Speaker / Guest** | Event (Assigned) | Manage session bio/slides, check timing & stage cues | Edit own profile/assets, confirm assigned slot, receive green-room/delay alerts | Contributor Portal | Upload presentation deck, review run-of-show cue, respond to delay notice | `MOD-02`, `MOD-04` (own cue), `MOD-11` | Own sessions, assigned room/stage info, speaker briefings, AV contact | Other speakers' contracts/fees, internal crowd incidents, attendee PII |
| **M. Vendor / Exhibitor** | Event (Assigned) | Coordinate booth/freight/load-in, meet SLAs | Manage own booth profile, upload compliance docs, confirm dock slots, opt-in lead scan | Contributor Portal | Submit COI/permits, book load-in window, view booth map & utility status | `MOD-02`, `MOD-04` (own tasks), `MOD-08` (own zone), `MOD-13` | Own booth/load-in slot, compliance checklist, vendor announcements, own leads | Competitor booths, internal budgets, crowd safety command, unrelated attendees |

---

## 3. Role Inheritance, Delegation & Authorisation Policy (`MOD-01`, `ADR-003`)

> [!IMPORTANT]
> **UI Hiding Is Not Security.** Hiding or disabling buttons in `apps/web-pwa` is strictly a UX convenience. All tenant isolation, RBAC/ABAC checks, and delegation rules are enforced **server-side** by `MOD-01` and PostgreSQL Row-Level Security (`ADR-003`).

### A. Organisation vs. Event-Level Inheritance
- Permissions **do not** silently cascade across unrelated tenants or across distinct scopes (e.g., an Event Owner of *Event A* has zero access to *Event B*).
- Within a single tenant, **Organisation Administrators (`B`)** have **portfolio governance rights** (manage org members, assign event roles, SSO, DPDP/DSAR queue, connector keys, org-wide audit logs, and aggregate KPIs).
- **Least-Privilege Rule on Sensitive Event Operations:** Organisation Administrators do **not** automatically receive operational live-safety execution rights (`Emergency Override` broadcast, medical note inspection, or direct incident command). To exercise those permissions inside a specific event, they must hold an explicit Event-level role assignment (or an audited temporary delegation), recorded in the audit log.

### B. Temporary Delegation & Deputy Roles
High-pressure live events require structured deputy coverage without sharing credentials:
- **Delegating User:** Only an active holder of the scope-appropriate authority (`B`, `C`, `E`, `G`, `H`, or `I`) may delegate a subset of permissions they themselves possess (never privilege escalation).
- **Receiving User:** Must be an authenticated member within the **same tenant**.
- **Permitted Scope:** Explicitly bounded to `(tenant_id, event_edition_id, optional zone_id, permission_subset)`.
- **Start & Expiry:** Mandatory `valid_from` and `valid_until` UTC timestamps (bounded duration; auto-expires cleanly with zero manual cleanup required).
- **Revocation:** Immediate manual revocation by the delegating user, Event Owner, or Org Admin — invalidating active authorisation decisions server-side.
- **Audit Trail:** Immutable log capturing delegator, delegatee, scope, reason, start/expiry, and revocation timestamp.

### C. Permission Conflict Resolution (Least Privilege)
1. **Explicit Deny Wins:** Any explicit deny rule or inactive/revoked shift window overrides allow grants.
2. **Scoped Union Within Tenant:** When a user holds multiple valid roles in the same event (e.g., Organiser + Volunteer), effective permissions are the union of their active non-denied grants for the selected workspace context.
3. **Default-Deny:** Absent an explicit grant matching `(tenant, event, zone, time_window)`, access is denied.

### D. Unauthorised Resource Response Policy (`404` vs. `403`)
To align with `MOD-01`, tenant isolation (`ADR-003`), and anti-enumeration security:
- **`404 Not Found`:** Returned for nonexistent resources **and** for **cross-tenant resources** (or private resources outside an authorised tenant boundary) so attackers cannot confirm whether another tenant's ID exists.
- **`403 Forbidden`:** Returned for **known resources inside the caller's authorised tenant boundary** when the caller is authenticated but lacks the required event/zone/role permission (with a safe RFC 9457 `ProblemDetails` message and `correlation_id`).

---

## 4. Sensitive Data & Emergency Governance Boundaries

1. **Emergency Override Broadcasts (`FR-092`):** Restricted strictly to **Event Owner (C)**, **Operations Manager (E)**, and **Security & Safety Officer (H)** with MFA; optional dual-confirmation rule configurable per tenant.
2. **Medical Privacy:** Medical incident notes are visible **only** to **Medical Response Coordinator (I)** and designated **Safety Officer (H)** summary views — never exposed in general volunteer or organiser feeds.
3. **Consent-Gated Tracking:** Staff/volunteer GPS or zone presence is surfaced **only** during active checked-in shifts and with explicit consent (`RSK-S04`, India DPDP Act).
4. **Role Transition During Live Mode:** A user assigned to a live event shift automatically sees a **Live Ops Banner** and quick-switch to their operational workspace, preventing accidental navigation into planning drafts.
