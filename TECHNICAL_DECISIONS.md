# Technical Decisions, Evaluations & ADRs — EVENTVERSE AI

**Version:** 0.4.0-impl-ready-baseline
**Last Updated:** 2026-12-28
**Status:** Core Architecture `[CONFIRMED]` — Engineering Baseline `[PROPOSED]` Ready for Final Sign-Off

> [!NOTE]
> Legend:
> - `[CONFIRMED]` — Previously approved architectural decision.
> - `[PROPOSED]` — Recommended vendor or tooling decision awaiting approval.
> - `[ASSUMPTION]` — Decision based on currently available information; requires external verification.
> - `[DEFERRED]` — Intentionally postponed until workload requirements justify it.
>
> **Important Verification Notice:** This document intentionally **does not invent pricing figures, free-tier quotas, or unverified regional SLAs**. All commercial pricing, India data-residency commitments, and contractual DPDP/ZDR terms must be verified directly with vendors during procurement/Phase 0.

---

## 1. Final Proposed Technology Stack Overview

| Layer | Selection | Status | Source ADR / Eval |
|---|---|---|---|
| **Backend (Core Transactional)** | **TypeScript** (Node.js LTS) + **Fastify** | `[CONFIRMED]` TS / `[PROPOSED]` Fastify | `ADR-002`, `ADR-012` |
| **Backend (AI, ML & Optimisation)** | **Python 3.12+** + **FastAPI** + **`uv`** + **Google OR-Tools** | `[CONFIRMED]` Python & OR-Tools | `ADR-002`, `ADR-007` |
| **Monorepo Tooling** | **`pnpm` workspaces + Turborepo** (+ `uv` workspace inside `compute-py`) | `[PROPOSED]` | `ADR-013` |
| **Inter-Service Contracts** | **OpenAPI 3.1** + **AsyncAPI 3.x / JSON Schema (Draft 2020-12)** + `openapi-typescript` / `json-schema-to-typescript` / `datamodel-code-generator` | `[CONFIRMED]` specs / `[PROPOSED]` tooling | `ADR-002`, `ADR-020` |
| **Database Migrations** | **`node-pg-migrate`** (SQL-first, PostGIS/pgvector/RLS-safe) | `[PROPOSED]` | `ADR-018` |
| **Code Quality Tooling** | **ESLint (flat config) + Prettier** (TS) · **`ruff` + `mypy --strict`** (Python) | `[PROPOSED]` | `ADR-019` |
| **Frontend & Mobile** | **React + TypeScript** via **Vite** (**PWA-first**); native apps later | `[CONFIRMED]` PWA / `[PROPOSED]` Vite | `ADR-009`, `ADR-014` |
| **Digital Twin Rendering** | **MapLibre GL / deck.gl** (2D/2.5D) → **Three.js** (3D extension) | `[CONFIRMED]` | `ADR-008` |
| **Primary Database** | **PostgreSQL 16+** (`PostGIS`, `pgvector`, RLS, native partitioning) | `[CONFIRMED]` | `ADR-003`, `ADR-004` |
| **Cache & Coordination** | **Redis 7+** (or Valkey) — justified caching/locks/coordination only | `[CONFIRMED]` | `ADR-004` |
| **Event Bus / Messaging** | **NATS JetStream** (Kafka/Redpanda triggers documented) | `[CONFIRMED]` | `ADR-005` |
| **Workflow Engine** | Lightweight durable queues initially; evaluate **Temporal** in Phase 3–4 | `[DEFERRED]` | `ADR-006` |
| **Authentication / Identity** | **AWS Cognito** (`ap-south-1`) behind `MOD-01` **Identity Adapter** *(WorkOS evaluated as future B2B SSO add-on)* | `[CONFIRMED]` pattern / `[PROPOSED]` provider | `ADR-010` |
| **Cloud & Deployment** | **AWS India (`ap-south-1` primary)** + **ECS Fargate** *(stateful NATS on dedicated EC2 + EBS)* — **Kubernetes deferred** | `[PROPOSED]` / `[DEFERRED]` K8s | `ADR-015` |
| **AI Model Strategy** | Provider-agnostic **Model Gateway** (`MOD-09`); multi-vendor shortlist (**Gemini** / **OpenAI** / **Anthropic** + VPC open-weight) | `[PROPOSED]` | `ADR-016` |
| **External Integrations** | Adapter-based via `MOD-13` (Payments, DLT SMS, WhatsApp, Email, Maps, S3 Storage) | `[CONFIRMED]` pattern / `[PROPOSED]` shortlist | `ADR-011`, `ADR-017` |
| **Engineering Standards** | Defined in [ENGINEERING_STANDARDS.md](file:///c:/EVENTVERSE-AI/ENGINEERING_STANDARDS.md) | `[PROPOSED]` | — |

---

## 2. Core Architecture Decision Records (`ADR-001` – `ADR-011`)

### `ADR-001`: Modular Monolith First with Selective Plane Extraction `[CONFIRMED]`
- Build the Core Platform (`MOD-01`, `MOD-02`, `MOD-04`, `MOD-06`, `MOD-10`, `MOD-12`, `MOD-13`) as a **Modular Monolith** with strict internal boundaries, paired with separate runtime planes for **Streaming/Real-Time** (`MOD-07`, `MOD-11`) and **AI/Optimisation Compute** (`MOD-03`, `MOD-05`, `MOD-08`, `MOD-09`).
- **Trade-offs:** Fast iteration, ACID integrity, low early ops cost; requires CI-enforced import boundaries.

### `ADR-002`: Polyglot Backend — TypeScript Core + Python AI/Optimisation `[CONFIRMED]`
- **TypeScript (Node.js LTS)** for core transactional APIs; **Python 3.12+ (FastAPI)** for AI, ML, RAG, simulation, and optimisation.
- Shared `/contracts` (OpenAPI 3.1 + AsyncAPI/JSON Schema) generate TS & Python models in CI. Propagate `traceparent`, `x-correlation-id`, `x-tenant-id`, and scoped caller auth context. Python services never write directly to Core transactional tables.

### `ADR-003`: Multi-Tenant Isolation & India-First Privacy `[CONFIRMED]`
- Mandatory `tenant_id` + **PostgreSQL Row-Level Security (RLS)** (`SET LOCAL app.tenant_id`) as Standard tier baseline; upgrade path to dedicated DB/schema (Enterprise) and dedicated cluster/region (Gov/Sovereign).
- Initial operational launch in **India**, designed for **India's DPDP Act 2023** (notice, granular consent, Data Principal rights, parental consent hooks for minors) and future international expansion (GDPR).

### `ADR-004`: PostgreSQL + PostGIS + pgvector & Justified Redis `[CONFIRMED]`
- **PostgreSQL 16+** with **PostGIS** and **pgvector**. Use native PostgreSQL time-range partitioning for early telemetry (**TimescaleDB** deferred until Phase 3+ benchmarks justify it).
- **Redis** (or managed Valkey) used strictly where caching, rate limiting, locks, or low-latency coordination are justified.

### `ADR-005`: NATS JetStream as Initial Durable Event Bus `[CONFIRMED]`
- Lightweight, low-latency, durable streams + real-time pub/sub.
- **Kafka/Redpanda Triggers:** (1) sustained >50k–100k events/sec with multi-day/week replayable retention, (2) need for Flink/Kafka Streams/wide Debezium CDC, (3) enterprise contracts requiring direct Kafka protocol, (4) multi-region geo-replicated log retention exceeding JetStream sizing.

### `ADR-006`: Deferred Temporal Evaluation `[DEFERRED]`
- Do **not** deploy **Temporal** in Phase 0–2. Use transactional outbox + NATS JetStream + lightweight durable queues + DB state machines initially. Re-evaluate Temporal at Phase 3–4 gate when `MOD-09` multi-agent human-approval workflows require long-running durable wait states and replay.

### `ADR-007`: Google OR-Tools for Deterministic Optimisation `[CONFIRMED]`
- Schedule generation, room/resource allocation, assignment, and shift rostering executed deterministically via **Google OR-Tools (CP-SAT / MIP)**. LLMs only translate intent into validated constraints and explain outputs/conflicts.

### `ADR-008`: 2D/2.5D-First Digital Twin Extensible to Three.js `[CONFIRMED]`
- Canonical geometry in **PostGIS / GeoJSON**; initial rendering via **MapLibre GL / deck.gl** (2D/2.5D); decoupled scene metadata layer extensible to **Three.js** (glTF/3D) in Phase 4.

### `ADR-009`: PWA-First Mobile Strategy `[CONFIRMED]`
- Responsive **PWA** first for participants and field staff (Service Worker offline caching). Native apps (React Native / Expo) deferred until background geofencing, deep NFC/BLE, or stricter iOS background push reliability become mandatory.

### `ADR-010`: Managed OIDC Auth Behind Identity Adapter `[CONFIRMED]` *(Vendor `[PROPOSED]`)*
- Wrap a managed OIDC-compatible provider behind `MOD-01` Identity Adapter so tenant membership, claims mapping, and RBAC/ABAC remain 100% owned by EVENTVERSE AI (allowing future provider swap or self-hosted Keycloak for sovereign gov tiers).
- *(See Section 3.5 for detailed provider comparison.)*

### `ADR-011`: External Payment Gateways Only `[CONFIRMED]`
- Integrate solely with external payment gateways & ticketing APIs via `MOD-13`. No proprietary payment processing system or raw card-data storage.
- *(See Section 3.7 for provider evaluation.)*

---

## 3. Detailed Technology Evaluations (`ADR-012` – `ADR-017`)

### 3.1 Backend Framework (`ADR-012`): NestJS vs. Fastify `[PROPOSED]`

| Criterion | Fastify | NestJS *(on Fastify adapter)* |
|---|---|---|
| **Architecture & Modularity** | Minimalist; encapsulated plugin scopes enforce boundaries explicitly with zero framework magic. | Strongly opinionated (`@Module`, DI container, decorators, guards, interceptors). |
| **Performance** | Higher baseline throughput, very low overhead, fast cold starts. | Slightly higher bootstrap/DI overhead (fast at runtime when paired with Fastify adapter). |
| **Security** | Explicit plugin-level auth hooks, strong schema validation prevents malformed inputs by default. | Structured Guards/Pipes/Filters reduce accidental omission in large teams. |
| **OpenAPI 3.1 Alignment** | First-class JSON Schema validation aligns naturally with contract-first OpenAPI 3.1 / TypeBox / Zod. | Strong `@nestjs/swagger` tooling, though historically code-first decorators can drift from contract-first specs. |
| **Testing** | Very clean via built-in `fastify.inject()` (no port binding required). | Built-in `Test.createTestingModule()` makes DI mocking easy, though boilerplate is heavier. |
| **Maintainability & Onboarding** | Simple mental model, tiny dependency tree, easier upgrades; requires team discipline for folder conventions. | Predictable structure for large enterprise teams familiar with Angular/Spring; heavier abstraction & upgrade churn. |
| **Scalability** | Stateless horizontal scaling; excellent for high-concurrency API & edge gateways. | Same horizontal scaling; slightly heavier memory footprint per instance. |

- **Recommendation (`[PROPOSED]`):** **Fastify** for the TypeScript Core Platform (`core-ts`).
- **Rationale:** EVENTVERSE AI already enforces **contract-first OpenAPI 3.1**, **minimal unnecessary dependencies**, and **explicit modular boundaries** (`MODULE_BREAKDOWN.md`). Fastify's encapsulated plugins, native JSON Schema validation, tiny footprint, and fast `inject()` testing fit cleanly without decorator/DI magic or code-first OpenAPI drift.
- **Revisit Trigger:** If the engineering team hired for Phase 1 has deep NestJS expertise and strongly prefers opinionated DI conventions, **NestJS on the Fastify adapter** is a viable alternative.

---

### 3.2 Monorepo Strategy (`ADR-013`): `pnpm + Turborepo` vs. `Nx` `[PROPOSED]`

| Criterion | `pnpm` Workspaces + Turborepo | Nx |
|---|---|---|
| **Configuration Complexity** | Very low (`pnpm-workspace.yaml` + small `turbo.json`). | Moderate-to-high (project graphs, executors, generators, plugin ecosystem). |
| **TypeScript Core + React PWA** | Excellent native workspace & caching support. | Excellent, plus rich code generators and module-boundary lint plugins. |
| **Python AI/ML Integration (`compute-py`)** | Handled cleanly via thin wrapper tasks (`uv run ...`) inside `turbo.json` or root task runner (`just`/scripts). | Possible via community/custom plugins, though still requires custom wiring for `uv`/pytest. |
| **Shared `/contracts` & Libraries** | First-class workspace linking (`workspace:*`) and hash-cached codegen pipelines. | First-class plus built-in affected-graph calculation. |
| **Build & Test Caching** | Fast local & remote task caching with minimal config. | Powerful distributed task execution & affected detection at very large scale. |
| **Lock-in & Upgrade Friction** | Very low; easy to leave or swap. | Higher coupling to Nx plugin versions during framework upgrades. |

- **Recommendation (`[PROPOSED]`):** **`pnpm` workspaces + Turborepo** (paired with **`uv`** inside `services/compute-py` and a thin root task runner for cross-language orchestration).
- **Rationale:** Keeps the monorepo fast, lightweight, and easy to understand for a lean multi-language team without taking on Nx's heavier plugin complexity before repository size warrants it. Enforce cross-module TS boundaries via ESLint rules rather than requiring Nx solely for that feature.

---

### 3.3 Frontend Architecture (`ADR-014`): Next.js vs. Vite + React `[PROPOSED]`

| Criterion | Vite + React (SPA + PWA) | Next.js (App Router) |
|---|---|---|
| **PWA & Offline Support** | Excellent (`vite-plugin-pwa` / Workbox); deterministic client-side caching & Service Worker control. | Supported, though SSR/RSC caching semantics add complexity when mixed with offline Service Workers. |
| **Authentication (OIDC)** | Clean SPA PKCE / BFF cookie flows talking directly to `core-ts` API. | Dual server/client auth contexts (middleware, RSC, Server Actions) increase subtle security bugs if misused. |
| **SEO / Public Pages** | Client-rendered SPA is weaker for SEO *(mitigated by separate static marketing site if needed later)*. | Best-in-class SSR/SSG for SEO-critical public marketing & event discovery portals. |
| **Dashboards & Real-Time UI** | Ideal for WebSocket command centres, live updates, and WebGL Digital Twin (`MapLibre` / `deck.gl` / `Three.js`). | Works via `"use client"` opt-outs — which negates most App Router benefits for operational apps. |
| **Maintainability & Upgrades** | Tiny config, fast HMR, minimal framework churn, strict API separation. | Rapidly evolving conventions (RSC, caching layers), tighter runtime coupling. |
| **Deployment Simplicity** | Pure static assets served via CDN/object storage — near-zero hosting cost and trivial scaling during traffic spikes. | Requires a Node.js server runtime (or vendor-specific serverless adapters) for SSR features. |

- **Recommendation (`[PROPOSED]`):** **`Vite + React` (TypeScript, SPA + PWA)** for the EVENTVERSE AI Operating System (Organiser Console, Digital Twin Command Centre, Field Staff & Participant PWA).
- **SEO Strategy (`[ASSUMPTION]`):** If SEO-heavy public event directories or marketing pages are needed later, add a tiny static landing/discovery site (e.g., Astro or Next.js static export) without dragging SSR server complexity into the real-time operational app.

---

### 3.4 Cloud Infrastructure (`ADR-015`): AWS ECS Fargate vs. GCP Cloud Run `[PROPOSED]`

| Criterion | AWS ECS Fargate *(`ap-south-1`)* | GCP Cloud Run *(`asia-south1`)* |
|---|---|---|
| **India-Region Availability** | Mumbai (`ap-south-1`) and Hyderabad (`ap-south-2`) *(verify exact service/AZ parity per SKU)*. | Mumbai (`asia-south1`) and Delhi (`asia-south2`) *(verify exact service parity per SKU)*. |
| **Container Deployment** | Task definitions via ECS; clean separation of API, worker, and streaming services; no cluster upgrades. | Very low-friction service deployment; excellent HTTP/serverless ergonomics and scale-to-zero. |
| **PostgreSQL Integration** | Native VPC access to **Amazon RDS PostgreSQL** (`PostGIS`, `pgvector`) + IAM/Secrets Manager. | VPC connector/Direct VPC egress to **Cloud SQL / AlloyDB PostgreSQL**. |
| **Networking** | Mature VPC, ALB/NLB, WAF, PrivateLink, security groups per service. | Clean global LB, Cloud Armor, Direct VPC egress. |
| **Redis Compatibility** | **ElastiCache** (Redis OSS / Valkey) inside the same private VPC. | **Memorystore** (Redis / Valkey) via VPC egress. |
| **NATS JetStream Deployment** | **Critical compatibility note:** JetStream requires **persistent block storage** for durable streams. Run a small 3-node **EC2 + EBS gp3** cluster in the private VPC (or managed Synadia Cloud) — *do not* rely on ephemeral Fargate storage or NFS/EFS for JetStream WAL. | **Critical compatibility note:** Cloud Run containers have **ephemeral disks only** and cannot host stateful JetStream brokers directly; requires separate **GCE VMs + Persistent Disk** (or Synadia Cloud). |
| **Object Storage** | **Amazon S3** (native standard, lifecycle policies, signed URLs, WORM audit option). | **Google Cloud Storage** (GCS); S3-interop mode available with minor differences. |
| **Security & Monitoring** | IAM task roles, KMS, Secrets Manager, CloudTrail, CloudWatch (+ OTel export). | Service accounts, KMS, Secret Manager, Cloud Audit Logs, Cloud Monitoring (+ OTel export). |
| **Scaling & WebSockets** | Always-on tasks scale smoothly on CPU/memory/queue depth; native **ALB/NLB** long-lived WebSocket support without per-request timeout constraints. | Auto-scales rapidly including to zero; WebSockets supported but subject to connection-duration limits & request-based scaling nuances. |
| **Operational Complexity** | **Low** (slightly more VPC/IAM setup than Cloud Run, offset by unified AWS tooling). | **Very Low** for stateless HTTP; rises slightly once stateful NATS VMs + VPC connectors are added. |
| **Cost Considerations** | Predictable always-on baseline; Savings Plans available *(verify live calculator; avoid guessing numbers)*. | Attractive scale-to-zero for bursty dev/low-traffic APIs; compare always-on CPU billing for live event WebSockets *(verify live calculator)*. |

- **Recommendation (`[PROPOSED]`):** **AWS `ap-south-1` (Mumbai)** with **ECS Fargate** for stateless services (`core-ts`, `compute-py`, streaming workers, WebSocket gateway), **RDS PostgreSQL (`PostGIS` + `pgvector`)**, **ElastiCache (Valkey/Redis)**, **Amazon S3**, and **NATS JetStream** on a dedicated minimal **EC2 + EBS gp3** cluster (or managed Synadia Cloud — evaluate operational trade-off in Phase 0).
- **Compatibility Issue Discovered:** Neither Fargate nor Cloud Run ephemeral containers should run **stateful durable NATS JetStream** storage directly. Hosting JetStream on dedicated block-backed instances (or a managed NATS offering) is mandatory for durability.
- **Kubernetes Status:** `[DEFERRED]` — re-evaluate managed EKS/GKE/AKS only when the criteria below are met.

#### Explicit Criteria for Adopting Managed Kubernetes (EKS / GKE / AKS) Later `[DEFERRED]`
Only migrate to Kubernetes when **two or more** of the following hold:
1. Platform runs **8–10+ independently scaled services/workers** with distinct GPU/CPU/memory bin-packing needs (e.g., Digital Twin physics sim, self-hosted ML inference, multi-region NATS).
2. Enterprise or government contracts require **portable on-prem/sovereign/air-gapped single-tenant cluster deployments**.
3. Dedicated platform/SRE capacity exists to operate cluster upgrades, CNI/network policies, autoscaling, and ingress security reliably.
4. Managed container per-task costs meaningfully exceed well-packed Kubernetes compute nodes (verified via billing data, not speculation).

---

### 3.5 Authentication Deep Comparison (`ADR-010`): WorkOS vs. AWS Cognito `[PROPOSED]`

| Criterion | AWS Cognito *(User Pools)* | WorkOS *(AuthKit / SSO / Directory Sync)* |
|---|---|---|
| **Authentication & Authorisation** | Standard OIDC/OAuth 2.0, hosted/custom login, JWT verification. Basic built-in groups; **EVENTVERSE `MOD-01` owns RBAC/ABAC** either way. | Modern AuthKit OIDC/OAuth 2.0, polished DX, native permission/role hooks. **EVENTVERSE `MOD-01` still owns fine-grained RBAC/ABAC.** |
| **Organisation & Tenant Management** | No rich native B2B "Organization" abstraction out of the box (modelled in `MOD-01` PostgreSQL tables + tenant claims). | First-class B2B **Organizations** concept (per-org SSO, domains, invitations, member lists). |
| **MFA** | Built-in TOTP & SMS MFA *(SMS costs & India DLT caveats apply)*. | Built-in MFA support across AuthKit flows. |
| **Enterprise SSO (SAML / OIDC)** | Supported via federation, though setup/troubleshooting per enterprise IdP requires more configuration glue. | Best-in-class enterprise **SSO (SAML/OIDC) & SCIM Directory Sync** with self-service admin portal. |
| **University-Scale User Populations** | Engineered for large consumer/attendee pools; commonly cost-predictable at bursty MAU scale *(verify current AWS pricing)*. | Strong for B2B org seats; **verify attendee/student MAU pricing carefully** before committing high-volume free/student events. |
| **Pricing Structure** | Usage-based MAU tiers on AWS billing *(verify live calculator; no pricing assumed here)*. | Plan/connection/MAU-based SaaS pricing *(verify live vendor quote; no pricing assumed here)*. |
| **India Data-Processing Considerations** | **Native India region (`ap-south-1` Mumbai)** deployment available directly inside our proposed AWS VPC/account. | **Requires external vendor verification** for India-specific regional storage/processing guarantees before claiming residency. |
| **DPDP Contractual Requirements** | Covered under AWS Data Processing Addendum / shared-responsibility model with full India-region control. | Requires reviewing WorkOS DPA, sub-processor list, cross-border transfer posture, and breach-notification SLAs under **India DPDP Act 2023**. |
| **Integration Complexity** | Medium (slightly more glue code for OIDC flows, custom UI, and org mapping). | Low (fast developer ergonomics, prebuilt SSO admin flows). |
| **Vendor Lock-in** | Mitigated completely by `MOD-01` **Identity Adapter** (pure OIDC `iss`/`sub` mapping + internal tenant tables). | Mitigated by `MOD-01` **Identity Adapter** — avoid coupling core tables to proprietary WorkOS org IDs. |

- **Recommendation (`[PROPOSED]`):** Select **AWS Cognito (`ap-south-1` Mumbai)** as the **initial Phase 1 managed OIDC provider**, strictly wrapped behind the **`MOD-01` Identity Adapter**.
- **Rationale:** Matches our proposed **AWS India (`ap-south-1`)** cloud baseline, provides **verifiable India-region data residency** for DPDP compliance and under-18 student data governance, keeps single-cloud IAM/CloudTrail auditing unified, and reduces risk of surprise B2B-oriented MAU bills during massive university festivals.
- **Future Extension:** Keep **WorkOS** as the preferred **optional Phase 5 / Enterprise SSO adapter** when corporate/summit customers demand turnkey SAML/SCIM Directory Sync. Self-hosted **Keycloak** remains the documented sovereign/air-gapped government tier path.

---

### 3.6 AI Provider Strategy (`ADR-016`): Model Gateway & Multi-Vendor Portability `[PROPOSED]`

| Provider / Path | Strengths | Considerations / Verification Needed |
|---|---|---|
| **Google Gemini (API / Vertex AI)** | Strong multimodal, long-context, structured JSON outputs, function calling, strong multilingual capabilities (incl. Indic languages). | Verify exact India regional endpoints (Vertex AI), ZDR terms, rate limits, and current pricing. |
| **OpenAI (API)** | Mature tool/function calling, structured outputs, broad embedding ecosystem. | Verify enterprise ZDR contract terms, cross-border transfer compliance under DPDP, latency from India. |
| **Anthropic (Claude API)** | Strong reasoning, instruction following, safety alignment, long-context analysis. | Verify regional processing options, ZDR terms, rate limits; pair with separate embedding provider. |
| **Self-Hosted / VPC Open-Weight** | Full data sovereignty for government/defence events; no third-party training/retention exposure. | Higher GPU infra & ops cost; reserve for Tier 3 Sovereign tenants (`ADR-003`) or lightweight classification/embedding tasks. |

- **Recommendation (`[PROPOSED]`):** Implement a **Provider-Agnostic Model Gateway** inside `compute-py` (`MOD-09`) supporting:
  1. **Role-based routing:** `reasoning_tier` (planning, conflict explanation, multi-agent synthesis), `fast_tier` (classification, tagging, Q&A triage), and `embedding_tier` (`pgvector` RAG).
  2. **Automatic fallback chain:** Primary provider → Secondary provider on timeout/429/5xx.
  3. **Strict Portability:** Standardised internal message/tool/JSON-Schema interface; zero direct vendor SDK imports outside gateway adapters.
  4. **Embedding Lock-in Guard:** Track `embedding_model_version` on every vector row so migrations can re-index cleanly without breaking search.
  5. **Privacy Gate:** Production traffic uses **Zero Data Retention (ZDR) / no-training API tiers only** (externally verified via vendor DPAs before enabling).

---

### 3.7 External Integration Provider Evaluation (`ADR-017`) `[PROPOSED]`

*(No provider is integrated yet; all live behind `MOD-13` / `MOD-11` adapter interfaces.)*

| Category | Shortlist Evaluated | Key Considerations & Verification Needed | Initial `[PROPOSED]` Lean |
|---|---|---|---|
| **Indian Payment Gateways** | **Razorpay**, **Cashfree**, **Stripe** | UPI/cards/netbanking support, split/marketplace payouts for organisers, webhook reliability, onboarding/kyc rules (verify current Stripe India availability). | **Razorpay** (primary India adapter) + adapter interface for **Cashfree / Stripe** |
| **SMS Delivery (India)** | **MSG91**, **Gupshup**, **Exotel**, **Twilio** | **Mandatory TRAI DLT registration** (entity, headers, templates) for Indian commercial/transactional SMS; delivery speed for OTP/emergency alerts. | **MSG91** or **Gupshup** *(verify DLT workflow & SLA)* |
| **WhatsApp Business API** | **Meta Cloud API (direct)**, **Gupshup**, **Interakt**, **Twilio** | Template approval turnaround, per-conversation billing, webhook reliability, India throughput. | **Gupshup** (if bundling SMS+WA) or **Meta Cloud API** direct |
| **Transactional Email** | **Amazon SES**, **Postmark**, **Resend**, **Brevo** | Deliverability, bounce/complaint webhooks, cost at high event-blast volume, India region sending (`ap-south-1`). | **Amazon SES** (native India region + cost at scale) behind adapter; **Postmark** option for critical alerts |
| **Maps & Geospatial** | **MapLibre GL + OpenStreetMap/PMTiles**, **MapTiler**, **Ola Maps**, **Google Maps Platform** | Indoor floor plans use custom GeoJSON/PostGIS regardless of basemap; outdoor campus/city geocoding & India POIs differ widely. | **MapLibre GL + OSM/PMTiles** (open, low cost) + optional **Ola Maps / Google Maps** geocoding adapter |
| **File / Object Storage** | **Amazon S3**, **Cloudflare R2**, **Google Cloud Storage**, **MinIO** (local) | S3 API compatibility, India residency, egress fees for attendee media/floor plans, signed URLs. | **Amazon S3** (`ap-south-1`, matches proposed AWS cloud) + **MinIO** for local Docker Compose |

---

### 3.8 Database Migrations (`ADR-018`): Drizzle Kit vs. `node-pg-migrate` `[PROPOSED]`

| Criterion | `node-pg-migrate` *(SQL-first)* | Drizzle Kit *(ORM-coupled)* |
|---|---|---|
| **PostgreSQL Native Depth** | First-class support for raw PostgreSQL DDL, extensions, triggers, functions, custom types, and `CREATE INDEX CONCURRENTLY`. | Strong for standard relational tables; advanced Postgres DDL often falls back to custom SQL files anyway. |
| **PostGIS & `pgvector`** | Effortless via explicit SQL (`CREATE EXTENSION`, `geometry(...)`, `vector(...)`, `GIST`/`HNSW` indexes). | Limited first-class schema abstractions for custom index ops/extensions — requires manual SQL tweaks. |
| **RLS Policies (`ADR-003`)** | Explicit, auditable `ENABLE/FORCE ROW LEVEL SECURITY` + `CREATE POLICY` statements reviewed directly in SQL diffs. | Supported more recently, though complex multi-table ABAC/RLS policies are clearer and safer as explicit SQL. |
| **Custom SQL & Partitions** | Native (`.sql` files or programmatic `pgm.sql()`), including native time-range partitioning and outbox triggers. | Secondary escape hatch via `--custom` migrations. |
| **Version Control & Rollbacks** | Timestamped sequential migrations, checksum/history table (`pgmigrations`), explicit `up`/`down` support. | Versioned snapshots + SQL output; rollback support is manual/limited. |
| **Production Safety** | Supports non-transactional migrations (mandatory for `CREATE INDEX CONCURRENTLY` & some `ALTER TYPE` ops). | Less explicit control over per-migration transaction boundaries for zero-downtime ops. |

- **Recommendation (`[PROPOSED]`):** **`node-pg-migrate`** using **plain SQL-first migrations** owned exclusively by `core-ts` (separate from any query builder/ORM choice).
- **Conventions:** Defined in [ENGINEERING_STANDARDS.md](file:///c:/EVENTVERSE-AI/ENGINEERING_STANDARDS.md#L127-L143) (expand-and-contract, mandatory RLS on tenant tables, immutable applied files, CI Testcontainers migration test).

---

### 3.9 Code Quality Tooling (`ADR-019`): ESLint + Prettier vs. Biome `[PROPOSED]`

| Criterion | ESLint (Flat Config) + Prettier | Biome |
|---|---|---|
| **Speed** | Moderate (faster with caching & Turborepo path filters). | Very fast (Rust-based single binary). |
| **Type-Aware Linting** | Mature & battle-tested (`typescript-eslint`: `no-floating-promises`, `no-misused-promises`, strict async safety). | Partial / evolving type-aware coverage compared to `typescript-eslint`. |
| **Architectural Boundaries** | Strong ecosystem (`eslint-plugin-boundaries` / `no-restricted-imports`) enforcing `MODULE_BREAKDOWN.md` rules. | Limited plugin ecosystem for custom cross-module architectural enforcement. |
| **Accessibility & React/PWA** | Mature `eslint-plugin-jsx-a11y`, `eslint-plugin-react-hooks`, `react-refresh`. | Growing built-in rules, not full plugin parity yet. |
| **Config Complexity** | Moderate (two tools, flat config simplifies setup). | Very low (single `biome.json`). |

- **Recommendation (`[PROPOSED]`):** **`ESLint` (flat config) + `Prettier`** as the single consistent TypeScript monorepo standard.
- **Python Standard (`[PROPOSED]`):** **`ruff`** (unified linter + formatter) + **`mypy --strict`** (static type checking) + **`uv`** (lockfile/environment management).
- **Revisit Trigger:** Re-evaluate Biome once its type-aware async rules and architectural boundary enforcement reach full parity.

---

### 3.10 Contract-First API Tooling (`ADR-020`) `[PROPOSED]`

- **Compatibility Finding Discovered:** **Fastify** defaults to **Ajv Draft-07**, whereas **OpenAPI 3.1.0** and **AsyncAPI 3.x** rely on **JSON Schema Draft 2020-12**. To avoid subtle schema validation mismatches (`prefixItems`, `unevaluatedProperties`, nullable `type: ["string", "null"]`), Fastify **must** be configured with **`Ajv2020`** (`ajv/dist/2020` + `ajv-formats`) when compiling `/contracts` schemas.
- **End-to-End Tooling Stack:**
  - **Specs:** OpenAPI **3.1.0** (`/contracts/openapi/`), AsyncAPI **3.x** (`/contracts/asyncapi/`), shared JSON Schema **Draft 2020-12** (`/contracts/schemas/`).
  - **TypeScript Codegen:** **`openapi-typescript`** (types) + **`openapi-fetch`** (typed client) for HTTP; **`json-schema-to-typescript`** for shared event/JSON Schema payloads.
  - **Python Codegen:** **`datamodel-code-generator`** producing **Pydantic v2** models directly from OpenAPI 3.1 and JSON Schema / AsyncAPI payload definitions.
  - **CI Drift Detection:**
    1. `Spectral` validates OpenAPI 3.1 & AsyncAPI 3.x style/security rules.
    2. `oasdiff` blocks unintentional breaking HTTP changes against `main`.
    3. CI runs contract codegen and asserts `git diff --exit-code` (fails if generated TS/Python files are stale or hand-edited).
    4. Runtime Fastify (`Ajv2020`) + Pydantic v2 validation in integration tests ensures live payloads match contracts.

---

## 4. Compatibility, Risk & Operational Complexity Summary

| Area | Estimated Operational Complexity | Notes |
|---|---|---|
| **Fastify + React/Vite PWA + `pnpm`/Turborepo** | **Low** | Fast local dev, low dependency footprint, clean boundaries. |
| **ESLint + Prettier (TS) / `ruff` + `mypy` (Py)** | **Low** | Standard, mature, high security/async safety. |
| **`node-pg-migrate` (SQL-first)** | **Low** | Direct PostgreSQL/PostGIS/pgvector/RLS control with zero ORM lock-in. |
| **Python FastAPI + `uv` + OR-Tools** | **Low–Medium** | Second backend toolchain, mitigated by `/contracts` CI codegen & `Ajv2020`. |
| **PostgreSQL (+PostGIS/pgvector) + Redis + NATS JetStream** | **Medium** | Single DB backbone + lightweight broker on persistent EBS-backed nodes. |
| **AWS `ap-south-1` ECS Fargate + Cognito (No K8s)** | **Low** | Minimal SRE load for Phases 0–3; native India residency; clear K8s graduation triggers. |
| **External Gateways + Multi-LLM Gateway** | **Low–Medium** | Eliminates custom auth/PCI liability; requires vendor DPA/ZDR/DLT verification. |

---

## 5. Unresolved Decisions Still Requiring Approval / Procurement Verification

- [ ] Approve **`ADR-010`** (**AWS Cognito** `ap-south-1` initial provider behind Identity Adapter)
- [ ] Approve **`ADR-012`** (**Fastify** core backend framework)
- [ ] Approve **`ADR-013`** (**`pnpm` + Turborepo** monorepo tooling)
- [ ] Approve **`ADR-014`** (**Vite + React PWA** frontend architecture)
- [ ] Approve **`ADR-015`** (**AWS `ap-south-1` + ECS Fargate**, NATS on EC2+EBS or Synadia Cloud, K8s deferred)
- [ ] Approve **`ADR-018`** (**`node-pg-migrate`** SQL-first migrations)
- [ ] Approve **`ADR-019`** (**ESLint + Prettier** TS / **`ruff` + `mypy --strict`** Python)
- [ ] Approve **`ADR-020`** (**Contract-first `Ajv2020` + `openapi-typescript` + `datamodel-code-generator` + CI drift gates**)
- [ ] **External Procurement Verification:** Confirm live pricing/ZDR/DPA/DLT terms for AWS India SKUs, **LLM/embedding vendors (`ADR-016`)**, **Razorpay/Cashfree**, **TRAI DLT SMS**, **WhatsApp Business API**, and **Amazon SES** (`ADR-017`).
