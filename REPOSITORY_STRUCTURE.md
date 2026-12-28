# Repository Structure — EVENTVERSE AI

**Version:** 0.4.0-impl-ready-baseline
**Last Updated:** 2026-12-28
**Status:** Initial Monorepo Layout (Pre-Scaffolding)

This document defines the directory layout, ownership boundaries, and cross-directory dependency rules for the **EVENTVERSE AI** monorepo. All architectural and technology choices referenced here live in [SYSTEM_ARCHITECTURE.md](file:///c:/EVENTVERSE-AI/SYSTEM_ARCHITECTURE.md), [TECHNICAL_DECISIONS.md](file:///c:/EVENTVERSE-AI/TECHNICAL_DECISIONS.md), and [ENGINEERING_STANDARDS.md](file:///c:/EVENTVERSE-AI/ENGINEERING_STANDARDS.md).

---

## 1. Directory Layout

```text
EVENTVERSE-AI/
├── apps/
│   └── web-pwa/                 # React + TypeScript + Vite PWA client
├── services/
│   ├── core-ts/                 # TypeScript (Fastify) Core Platform modular monolith
│   └── compute-py/              # Python 3.12+ (FastAPI + uv) AI, ML & OR-Tools services
├── contracts/
│   ├── openapi/                 # OpenAPI 3.1.0 HTTP API specifications
│   ├── asyncapi/                # AsyncAPI 3.x NATS JetStream & webhook event specs
│   └── json-schema/             # Shared JSON Schema Draft 2020-12 definitions
├── packages/
│   └── shared-config/           # Shared tsconfig, ESLint, Prettier presets
├── infrastructure/
│   ├── docker/                  # Dockerfiles & local Docker Compose backing services
│   ├── scripts/                 # Developer, CI & operational automation scripts
│   └── terraform/               # Cloud Infrastructure-as-Code (AWS ap-south-1)
├── tests/
│   ├── integration/             # Cross-service & DB/RLS/NATS Testcontainers suites
│   ├── e2e/                     # Playwright end-to-end user-journey suites
│   ├── performance/             # k6 load, spike & WebSocket fan-out tests
│   └── security/                # AuthZ, tenant isolation & AI red-team test suites
├── docs/                        # Supplementary runbooks, threat models & diagrams
├── .github/
│   └── workflows/               # CI/CD workflow definitions (created in Phase 0)
├── .editorconfig                # Cross-editor formatting defaults
├── .gitattributes               # Line-ending and binary-file normalization
├── .gitignore                   # Secret, dependency, build & IDE exclusions
└── [root architectural docs]    # README, PRD, Architecture, Modules, Roadmap, ADRs, Risks, Standards
```

---

## 2. Directory Responsibilities & Ownership

| Path | Owns | Must Not Contain |
|---|---|---|
| **`apps/web-pwa/`** | Participant, Field Staff, Organiser & Digital Twin UI (`Vite + React + TypeScript` PWA, Service Worker offline caching). | Direct database access, backend secrets, or domain authorization logic (UI checks are UX only). |
| **`services/core-ts/`** | Transactional modular monolith (`MOD-01`, `MOD-02`, `MOD-04`, `MOD-06`, `MOD-10`, `MOD-12` admin, `MOD-13`), auth/RBAC/RLS enforcement, outbox publishing, and **`node-pg-migrate` SQL migrations**. | AI model SDK calls directly (route through `compute-py` Model Gateway), OR-Tools logic, or UI components. |
| **`services/compute-py/`** | Event Intelligence/RAG (`MOD-03`), OR-Tools optimisation (`MOD-05`), Digital Twin simulation (`MOD-08`), Multi-Agent AI Orchestration (`MOD-09`). | Direct mutations to Core transactional PostgreSQL tables or schema migrations. |
| **`contracts/`** | Canonical API & event specs (`openapi/`, `asyncapi/`, `json-schema/`). Single source of truth for TS & Python code generation (`ADR-020`). | Hand-edited generated output files or service implementation logic. |
| **`packages/shared-config/`** | Tooling presets (`tsconfig`, ESLint flat config, Prettier). | Domain entities, runtime business logic, or secrets. |
| **`infrastructure/`** | Local Compose backing services (`docker/`), operational/CI helper scripts (`scripts/`), and Terraform/OpenTofu IaC (`terraform/`). | Real credentials, `.env` files, or `.tfvars` with secrets. |
| **`tests/`** | Cross-service, system-level `integration/`, `e2e/`, `performance/`, and `security/` suites. | Pure single-module unit tests (colocated inside the owning service/app). |
| **`docs/`** | Runbooks, threat models, compliance checklists, onboarding guides, and supplementary diagrams. | Duplicates of the root architectural foundation documents. |
| **`.github/workflows/`** | CI/CD automation pipelines (added in Phase 0 scaffolding). | Embedded plaintext secrets (use repository/environment secret stores). |

---

## 3. Service Boundary Rules

1. **Core ↔ Compute Isolation (`ADR-002`):** `core-ts` and `compute-py` communicate exclusively via `/internal/v1` REST APIs (OpenAPI 3.1) or **NATS JetStream** subjects (AsyncAPI 3.x), propagating `traceparent`, `x-correlation-id`, `x-tenant-id`, and scoped auth context.
2. **Database Ownership (`ADR-003`, `ADR-018`):** `core-ts` is the sole owner of Core PostgreSQL schema migrations and transactional writes. All tenant tables enforce **Row-Level Security (RLS)**.
3. **Frontend Separation (`ADR-014`):** `apps/web-pwa` interacts strictly with public `/api/v1` endpoints and authenticated WebSocket/SSE streams — never internal `/internal/v1` routes.

---

## 4. Contract Ownership Rules

- Any change to an API endpoint, error schema, or NATS event payload **begins in `contracts/`**.
- OpenAPI 3.1 specs are validated with **Spectral**, diffed for breaking changes with **`oasdiff`**, and compiled into generated TypeScript (`openapi-typescript` / `openapi-fetch` / `json-schema-to-typescript`) and Python Pydantic v2 (`datamodel-code-generator`) artifacts.
- CI enforces `git diff --exit-code` after regeneration so contract drift fails builds automatically.

---

## 5. Shared Package Rules

- Only add new packages under `packages/` when logic is genuinely shared across **two or more** TypeScript workspaces and carries zero domain leakage.
- Keep `packages/shared-config/` strictly dev-time configuration (no runtime dependencies).
- Python shared utilities remain inside `services/compute-py/` (`uv` workspace) until a second Python service exists.

---

## 6. Testing Directory Responsibilities

- **`tests/integration/`** — Real backing services via **Testcontainers** (`PostgreSQL + PostGIS + pgvector + RLS`, `Redis`, `NATS JetStream`), including mandatory negative cross-tenant isolation tests.
- **`tests/e2e/`** — End-to-end **Playwright** tests covering core organiser, workforce, and participant journeys against the running PWA + backend stack.
- **`tests/performance/`** — **`k6`** HTTP and WebSocket load/spike scenarios (especially live-event telemetry and fan-out SLOs).
- **`tests/security/`** — AuthZ/RBAC matrix verification, webhook signature validation, and AI prompt-injection red-team regression tests.

---

## 7. Infrastructure Directory Responsibilities

- **`infrastructure/docker/`** — OCI container build files for production parity and local Compose setup for developer onboarding.
- **`infrastructure/scripts/`** — Idempotent, documented scripts for contract checks, local checks, and release verification.
- **`infrastructure/terraform/`** — Declarative, versioned AWS `ap-south-1` infrastructure (`VPC`, `RDS PostgreSQL`, `ElastiCache`, `S3`, `ECS Fargate`, `Cognito`, `IAM`, `KMS`, `Secrets Manager`, `NATS JetStream` EBS-backed nodes) using remote encrypted state.

---

## 8. Root Documentation Preservation

The eight baseline foundation documents (`README.md`, `PRODUCT_REQUIREMENTS.md`, `SYSTEM_ARCHITECTURE.md`, `MODULE_BREAKDOWN.md`, `DEVELOPMENT_ROADMAP.md`, `TECHNICAL_DECISIONS.md`, `RISKS_AND_CONSTRAINTS.md`, `ENGINEERING_STANDARDS.md`) plus this file remain in the repository root as the authoritative project blueprint.
