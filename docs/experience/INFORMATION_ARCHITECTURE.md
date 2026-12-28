# Information Architecture — EVENTVERSE AI

**Version:** 0.4.0-experience-architecture
**Status:** `[PROPOSED]` — Extends existing routes in `apps/web-pwa/src/app/router.tsx`

---

## 1. Recommended Navigation Model

EVENTVERSE AI adopts a **Two-Tier Context-First Navigation Model**:
- **Tier 1 (Persistent Top Bar):** Organisation switcher → Event Edition switcher → Global Search / Command Palette (`Ctrl+K` / `Cmd+K`) → Mode badge (`Planning` / `Live Event` / `Closed`) → Alerts Inbox → Theme Toggle & Profile.
- **Tier 2 (Left Collapsible Sidebar — Role-Filtered):** Groups items by **user intent**, never exposing internal microservice names. Users only see sections permitted by their active scope.
- **Mobile Adaptation (`< 768px`):** Sidebar collapses to a **Bottom Tab Bar** (max 4 primary tabs + `More` sheet) tailored to Participant, Field Crew, or On-the-Go Organiser roles.

---

## 2. Sitemap Overview

```mermaid
flowchart TB
    ROOT["EVENTVERSE AI"]
    ROOT --> PUB["Public Website (/)"]
    ROOT --> AUTH["Authentication (/auth/*)"]
    ROOT --> ORG["Organisation Workspace (/organiser)"]
    ROOT --> EVT["Event Workspace (/organiser/events/:eventId/*)"]
    ROOT --> PART["Participant Experience (/participant/*)"]
    ROOT --> CREW["Field Staff Workspace (/workforce/field/*)"]
    ROOT --> CONTRIB["Contributor Portal (/contributor/*)"]
    ROOT --> ADMIN["Platform Administration (/admin/*)"]

    EVT --> CTRL["Organiser Control Centre"]
    EVT --> OPS["Operations Command Centre"]
    EVT --> WF["Workforce Management"]
    EVT --> VENUE["Venue & Resources"]
    EVT --> INTEL["Event Intelligence"]
    EVT --> AI["AI Agents & Approvals"]
    EVT --> TWIN["Digital Twin"]
    EVT --> CROWD["Crowd & Safety"]
    EVT --> ESG["Analytics & Sustainability"]
    EVT --> SET["Integrations & Settings"]
```

---

## 3. Complete Application Area Hierarchy (All 16 Areas)

| # | Area & Route Prefix | Purpose | Primary Users | Key Navigation Items & Subpages | Parent → Child | Access Requirement |
|---|---|---|---|---|---|---|
| 1 | **Public Website** (`/`, `/discover`, `/legal/*`) | Product entry, public event discovery (future static site), DPDP privacy notices | Public, Attendees | Overview, Event Discovery, Accessibility Statement, Privacy/DPDP Policy | Root | Public |
| 2 | **Authentication** (`/auth/*`) | Managed OIDC redirect/callback, MFA challenge, tenant/role selector (`ADR-010`) | All authenticated | Sign In (OIDC redirect), Callback, Session Expired, Select Workspace/Role | Root | Public / Pre-auth |
| 3 | **Organisation Workspace** (`/organiser`) | Multi-event portfolio, team/RBAC, org templates, billing/quotas | Org Admin, Event Owner | Portfolio Dashboard, Events List, Create Event, Team & Roles, Brand & Templates, DPDP & Consent Log, Org Integrations | Root → Event Workspace | Org scope |
| 4 | **Event Workspace** (`/organiser/events/:eventId`) | Scoped home for a single event edition | Owner, Organiser, Ops, Venue, Workforce, Safety | Event Overview (Readiness Score), Lifecycle Controls (`Draft → Planning → Published → Live → Closed`), Event Settings | Org → Event | Event scope |
| 5 | **Organiser Control Centre** (`.../planning`) | Planning, AI briefs, budgets, risks, run-of-show, registrations | Owner, Organiser | AI Planning Brief, WBS & Milestones, Budget & Procurement, Risk Register, Run-of-Show, Registrations & Tickets (via external gateway) | Event → Control Centre | Event (Organiser/Owner) |
| 6 | **Operations Command Centre** (`.../ops`) | Real-time day-of orchestration and escalation | Ops Manager, Safety, Medical | Live Status Board, Active Run-of-Show Cues, Incident Queue, Medical Queue, Comms & Broadcast Composer, Shift Readiness | Event → Ops Command | Event (Live Ops roles) |
| 7 | **Participant Experience** (`/participant/:eventSlug`) | Mobile-first attendee companion PWA | Participant / Attendee | Home (Now/Next), My Schedule, Program Explorer, Venue Map & Wayfinding, Live Alerts, Engagement (Q&A/Polls/Hackathon), My Badge/Ticket, Privacy & Preferences | Root (mobile-first) | Public / Registered self |
| 8 | **Workforce Workspace** (`.../workforce` & `/workforce/field`) | Staffing, certifications, rostering, and mobile field execution | Workforce Mgr, Staff/Volunteer | Roster Builder, Staff Directory & Certs, Shift Check-Ins, Task Dispatch Board; *Field shell:* My Shifts, My Tasks, Zone Map, Report Incident, Briefings | Event → Workforce | Event Mgr / Shift self |
| 9 | **Venue & Resource Management** (`.../venues`) | Spatial assets, rooms, equipment, vendor load-in | Venue Mgr, Scheduler, Vendor | Venues & Rooms, Asset/AV Inventory, CAD/Map Importer, Capacity Rules, Vendor Load-In Schedule | Event → Venue | Event (Venue/Scheduler) |
| 10 | **Event Intelligence** (`.../intelligence`) | Unified context, scoped RAG search, KPIs, anomalies, benchmarks | Owner, Organiser, Org Admin | Knowledge Library (Docs), Semantic Q&A Search, Readiness & Anomaly Feed, Intra-Tenant Benchmarks | Event → Intelligence | Event (Read/Write scoped) |
| 11 | **AI Agent Management** (`.../ai-agents`) | Governed multi-agent runs, approval gates, token budgets, audit | Owner, Organiser, Ops, Org Admin | Pending Human Approvals, Agent Activity & Trace Log, Agent Policies & Tool Scopes, Token/Cost Usage | Event → AI Agents | Event Admin / Approver |
| 12 | **Digital Twin** (`.../digital-twin`) | 2D/2.5D spatial live view + simulation (`Three.js` 3D future) | Ops, Venue, Safety, Medical | Live Operational Map, Layer Controls (Density/Incidents/Crew/Assets), Pre-Event Scenario Simulator, Routing & Accessibility Graph | Event → Digital Twin | Event (Ops/Venue/Safety) |
| 13 | **Crowd Intelligence & Safety** (`.../safety`) | Real-time density, queues, thresholds, SOP playbooks, incidents | Safety Officer, Medical, Ops | Zone Occupancy Matrix, Queue & Forecast View, Alert Thresholds, Incident Command Detail, SOP Playbooks, Sensor Feed Health | Event → Safety | Event (Safety/Ops/Medical) |
| 14 | **Analytics & Sustainability** (`.../analytics`) | Operational KPIs, carbon/waste/energy ESG reporting | Owner, ESG/Compliance, Org Admin | Executive Summary, Operational SLAs, Sustainability Footprint (CO₂e), Emission Factor Library, Report Exports (PDF/CSV/JSON) | Event → Analytics | Event / Org ESG scope |
| 15 | **Platform Administration** (`/admin/*`) | Multi-tenant SaaS control plane | Platform Admin | Platform Health, Tenant Directory, Provision/Suspend Tenant, Quotas & Feature Flags, Global AI Cost Telemetry, Platform Audit Log | Root → Admin | Platform scope only |
| 16 | **Integrations & Settings** (`.../settings` & `/organiser/settings`) | External gateways, webhooks, auth/SSO, DPDP, notifications | Org Admin, Event Owner | Payment & Ticketing Connectors (`MOD-13`), SMS/WhatsApp/Email Channels (`MOD-11`), Outbound Webhooks & Logs, Auth/SSO Settings (`ADR-010`), Retention & DPDP Requests | Org / Event → Settings | Org/Event Admin |

*(Plus **Contributor Portal** `/contributor/:eventSlug` for Speaker/Guest & Vendor/Exhibitor self-service — noted as `[OPEN UX DECISION]` on unified vs. split tabs.)*
