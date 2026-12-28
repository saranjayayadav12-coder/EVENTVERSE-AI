# Engineering Standards — EVENTVERSE AI

**Version:** 0.4.0-impl-ready-baseline
**Last Updated:** 2026-12-28
**Status:** `[PROPOSED]` — Implementation-Ready Baseline Awaiting Final Sign-Off

> [!NOTE]
> Legend:
> - `[CONFIRMED]` — Previously approved architectural decision.
> - `[PROPOSED]` — Recommended standard or tooling awaiting approval.
> - `[ASSUMPTION]` — Baseline assumption based on currently available information.
> - `[DEFERRED]` — Intentionally postponed until workload requirements justify it.

This document establishes the day-one engineering standards for **EVENTVERSE AI** across the **TypeScript Core Platform**, **Python AI/ML/Optimisation Services**, **React/TS PWA**, and shared **`/contracts`** packages. It exists to prevent architectural drift, security regressions, and inconsistent tooling before any application code is written.

---

## 1. TypeScript & Python Coding Conventions

### 1.1 TypeScript (`core-ts`, `web-pwa`, shared packages) `[PROPOSED]`
- **Runtime:** Node.js Active LTS pinned via `.nvmrc` / `engines`.
- **Compiler:** Strict mode enabled globally (`"strict": true`, `"noUncheckedIndexedAccess": true`, `"exactOptionalPropertyTypes": true`).
- **Forbidden Patterns:** No `any` (use `unknown` + runtime schema validation), no non-null assertions (`!`) without an explanatory comment, no implicit floating promises.
- **Formatting & Linting (`ADR-019`):** **ESLint (flat config)** with TypeScript type-aware rules (`no-floating-promises`, `no-misused-promises`), `eslint-plugin-boundaries` (enforcing `MODULE_BREAKDOWN.md`), `jsx-a11y`, and **Prettier** for formatting. Enforce zero warnings in CI. *(Biome deferred until type-aware & architectural-boundary parity matures.)*
- **Module Boundaries:** Enforce strict feature-module folder structure (`src/modules/<mod-id>-<name>/{domain,application,infrastructure,api}`). Cross-module imports may only target another module's public `index.ts` facade (`MODULE_BREAKDOWN.md` rules).
- **Naming:** `kebab-case` files and directories, `PascalCase` types/classes/components, `camelCase` functions/variables, `UPPER_SNAKE_CASE` constants.

### 1.2 Python (`compute-py` — AI, ML, RAG & Optimisation) `[PROPOSED]`
- **Runtime:** Python 3.12+ pinned via `.python-version`.
- **Packaging & Tooling:** **`uv`** for deterministic dependency resolution, lockfiles (`uv.lock`), and fast virtual environments.
- **Typing:** Mandatory type annotations on all public functions, service boundaries, and data models; checked with **`mypy --strict`** (or **`pyright`**).
- **Validation:** **Pydantic v2** models generated from or validated against `/contracts`.
- **Formatting & Linting:** **`ruff`** (both lint and format rules) replacing legacy flake8/black/isort sprawl.
- **Separation:** Keep pure domain logic (constraint compilers, scoring functions, prompt builders) decoupled from FastAPI route handlers and external SDK clients for deterministic unit testing.

---

## 2. API Versioning Strategy `[CONFIRMED]` / `[PROPOSED]`

- **URI Major Versioning:** Public and inter-service REST APIs use explicit major version prefixes: `/api/v1/...`.
- **Backward Compatibility:** Within a major version (`v1`), only **additive, non-breaking changes** are permitted (new optional fields, new endpoints, new enum values documented as extensible).
- **Breaking Changes:** Require a new major version (`/api/v2/...`) with a documented deprecation period and sunset headers (`Deprecation`, `Sunset`, `Link`).
- **Internal Service APIs (`core-ts` ↔ `compute-py`):** Versioned under `/internal/v1/...`, never exposed on the public ingress gateway.
- **Idempotency:** Mutating endpoints for payments, registrations, dispatches, and webhook ingestion must accept an `Idempotency-Key` header and persist deduplication keys safely.

---

## 3. OpenAPI 3.1 Contracts `[CONFIRMED]`

- **Contract-First Workflow:** API specs live in `/contracts/openapi/` and are authored/reviewed **before** route implementation.
- **Specification Standard:** OpenAPI **3.1.0** (full JSON Schema Draft 2020-12 compatibility).
- **Fastify Compatibility Requirement (`ADR-020`):** Configure Fastify with **`Ajv2020`** (`ajv/dist/2020` + `ajv-formats`) instead of the default Draft-07 Ajv instance so OpenAPI 3.1 / Draft 2020-12 schemas validate identically at runtime.
- **Linting & Breaking-Change Checks:** Validate specs in CI using **Spectral** (style/security rules) and **`oasdiff`** (automated breaking-change detection against `main`).
- **Code Generation & Drift Detection:**
  - TypeScript: **`openapi-typescript`** + **`openapi-fetch`** (HTTP) and **`json-schema-to-typescript`** (shared schemas).
  - Python: **`datamodel-code-generator`** producing **Pydantic v2** models.
  - CI regenerates contract outputs and runs `git diff --exit-code` so stale or hand-edited generated files fail the build.
- **Mandatory Elements:** Every endpoint spec must declare authentication scheme, required permissions/scopes, request/response schemas, pagination format, error responses (Section 5), and example payloads.

---

## 4. AsyncAPI & JSON Schema (Event Contracts) `[CONFIRMED]`

- **Specification Standard:** **AsyncAPI 3.x** backed by **JSON Schema (Draft 2020-12)** stored in `/contracts/asyncapi/` for all **NATS JetStream** subjects and webhook payloads.
- **Subject Naming Convention (`[PROPOSED]`):**
  `eventverse.<domain>.<entity>.<action>.v<major>`
  *(Example: `eventverse.schedule.version.published.v1`, `eventverse.crowd.alert.triggered.v1`)*
- **Standard Event Envelope:** Every domain event must carry:
  ```json
  {
    "event_id": "uuid-v7",
    "event_type": "eventverse.schedule.version.published.v1",
    "occurred_at": "ISO-8601 UTC timestamp",
    "tenant_id": "uuid",
    "event_edition_id": "uuid | null",
    "correlation_id": "uuid",
    "traceparent": "W3C trace context",
    "actor": { "type": "user | agent | system", "id": "string" },
    "payload": {}
  }
  ```
- **Evolution Rule:** Event schemas must remain backward-compatible within a major version (`v1`). Consumers must ignore unknown additive fields and be idempotent on `event_id`.

---

## 5. Error Handling Standard `[PROPOSED]`

- **HTTP Problem Details (RFC 9457):** All HTTP error responses return `application/problem+json` with a consistent structure:
  - `type` (stable URI/code identifier, e.g., `urn:eventverse:error:tenant-isolation-violation`)
  - `title` (short human-readable summary)
  - `status` (HTTP status code)
  - `detail` (safe, actionable explanation — never raw stack traces or SQL)
  - `instance` / `correlation_id` (for log/trace lookup)
  - `errors` (optional structured field-level validation list)
- **Domain vs. Infrastructure Errors:** Use typed domain error classes mapped centrally at the HTTP/API boundary.
- **No Silent Swallowing:** Empty `catch`/`except` blocks are forbidden. Retryable transient errors (timeouts, 429, 503) must use bounded exponential backoff with jitter.
- **Fail-Closed Security:** Authorisation, tenant resolution, and webhook signature verification errors always fail closed (`401`/`403`).

---

## 6. Logging & Observability `[CONFIRMED]` / `[PROPOSED]`

- **Telemetry Standard:** **OpenTelemetry (OTel)** SDKs across TypeScript Core, Python Compute, and client error hooks.
- **Structured Logging:** JSON logs only in non-local environments (`timestamp`, `level`, `service`, `env`, `tenant_id`, `correlation_id`, `trace_id`, `span_id`, `message`, `metadata`).
- **PII & Secret Redaction:** Automated log redaction filters strip `authorization`, `cookie`, tokens, passwords, phone numbers, emails, and raw request bodies containing PII. Never log raw LLM prompts containing sensitive personal data unless explicitly masked/policy-approved.
- **Metrics:** Follow **RED** (Rate, Errors, Duration) for APIs/workers and **USE** (Utilisation, Saturation, Errors) for databases/queues. Track AI-specific metrics: model latency, token consumption, estimated cost per tenant, fallback triggers, and refusal/approval rates.
- **Health Probes:** Every runtime exposes `/health/live` (process alive) and `/health/ready` (DB/NATS dependencies reachable).

---

## 7. Environment Configuration `[PROPOSED]`

- **12-Factor Principle:** All runtime configuration comes from environment variables — never hardcoded environment checks scattered through domain logic.
- **Fail-Fast Validation:** Validate all environment variables at application startup using strict schemas (**Zod** in TypeScript, **Pydantic Settings** in Python). Missing or malformed values crash startup immediately.
- **No Committed `.env` Files:** Only `.env.example` (with placeholder descriptions, never real credentials) is committed.
- **Environments:** `local` (Docker Compose), `dev` (shared integration), `staging` (production mirror for pre-release & pilot rehearsals), `prod` (India primary region initially).

---

## 8. Secret Management `[CONFIRMED]` / `[PROPOSED]`

- **Local Development:** Local `.env` (gitignored) or ephemeral dev secrets; zero production secrets on developer laptops.
- **CI/CD & Cloud:** Store secrets strictly in cloud secret managers (**AWS Secrets Manager / SSM Parameter Store**, **GCP Secret Manager**, or **Azure Key Vault**) injected at runtime with least-privilege IAM roles.
- **Rotation & Access:** Rotate database credentials, API keys, and webhook signing secrets periodically and immediately on suspected exposure.
- **Scanning:** Enable pre-commit and CI secret scanning (**`gitleaks`**) on every commit/PR.

---

## 9. Database Migrations `[CONFIRMED]` / `[PROPOSED]`

- **Tooling (`ADR-018`, `[PROPOSED]`):** **`node-pg-migrate`** using explicit SQL-first versioned migrations owned exclusively by `core-ts`. Python services **do not** run schema migrations against Core transactional tables.
- **Conventions:**
  - Naming: `YYYYMMDDHHMMSS_<mod>_<description>.sql` (sequential, immutable once merged).
  - Explicit `up` / `down` SQL blocks; rollbacks tested in dev/staging, with forward-fix preferred in production to protect live data.
  - Non-transactional migrations enabled explicitly for `CREATE INDEX CONCURRENTLY` and unsupported DDL ops.
  - Every migration runs automatically in CI against a fresh **Testcontainers** PostgreSQL (+`PostGIS` +`pgvector`) instance.
- **Zero-Downtime Rule (Expand-and-Contract):**
  1. *Expand:* Add nullable column / new table / new index (`CREATE INDEX CONCURRENTLY`).
  2. *Migrate:* Deploy code writing to both old and new shapes; backfill in throttled batches.
  3. *Contract:* Remove old column/constraint in a subsequent release only after verifying zero readers/writers.
- **RLS Requirement:** Every new tenant-scoped table **must** include `tenant_id NOT NULL`, an RLS policy (`ENABLE ROW LEVEL SECURITY` + `FORCE ROW LEVEL SECURITY`), and an accompanying negative isolation test before merge.
- **Immutability:** Applied migration files are never edited; fixes always go in a new forward migration.

---

## 10. Automated Testing Pyramid `[CONFIRMED]` / `[PROPOSED]`

| Layer | Purpose | Tooling `[PROPOSED]` | CI Gate |
|---|---|---|---|
| **Unit Tests** | Pure domain logic, state machines, policy evaluation, constraint compilers, calculations | `Vitest` (TS/React), `pytest` (Python) | Every PR |
| **Integration Tests** | Real PostgreSQL (+PostGIS/pgvector/RLS), Redis, NATS JetStream via **Testcontainers** | `Vitest` / `pytest` + Testcontainers | Every PR (core paths) |
| **Multi-Tenant Isolation** | Negative tests asserting Tenant A cannot read/write/search Tenant B rows, vectors, files, or sockets | Dedicated suite | Every PR touching DB/API/RAG |
| **Contract Tests** | OpenAPI & AsyncAPI schema validation + breaking-change checks | `Spectral`, `oasdiff`, codegen diff | Every PR |
| **E2E / Browser Tests** | Critical user journeys across Organiser & Participant PWA | `Playwright` | Nightly + release branches |
| **AI Evaluation Harness** | Golden datasets for groundedness, schema validity, prompt-injection resistance, cost/latency | `pytest` eval suite | PRs touching prompts/models + scheduled |
| **Load & Chaos Tests** | Telemetry spikes, WebSocket fan-out, provider outages | `k6` (HTTP/WS) | Pre-Phase 3+ & major event readiness |

- **Coverage Guideline `[PROPOSED]`:** Enforce high coverage on security/authz, financial/emission math, and solver constraints; avoid vanity 100% coverage targets that encourage brittle tests.

---

## 11. Git Branching & Pull Requests `[PROPOSED]`

- **Model:** **Trunk-Based Development** with protected `main` branch and short-lived feature branches (`feat/<scope>`, `fix/<scope>`, `chore/<scope>`, `docs/<scope>`).
- **Commit Format:** **Conventional Commits** (`feat(mod-02): add venue capacity validation`) to enable clean changelogs and traceable history.
- **PR Requirements:**
  - Small, focused PRs (target `< 400` lines changed excluding generated files/docs).
  - Linked requirement/ADR reference where applicable.
  - All required CI checks passing (lint, typecheck, tests, security, contract checks).
  - At least **1 approving review** (2 approvals for `MOD-01` IAM/RLS, migrations, security policies, or infra changes).
  - Squash merge to keep `main` history clean and revertible.

---

## 12. Dependency Management `[PROPOSED]`

- **Minimalism Rule:** Do not add a new library if the standard library or an already-approved dependency covers the need cleanly. New runtime dependencies require brief justification in the PR description (bundle/security/maintenance cost).
- **Lockfiles:** Always commit lockfiles (`pnpm-lock.yaml`, `uv.lock`) and install with frozen lockfiles in CI (`--frozen-lockfile` / `--locked`).
- **Automated Updates:** Use **Renovate** (or Dependabot) for grouped patch/minor updates; major upgrades require explicit review.
- **License Check:** Screen new dependencies for copyleft/restrictive licenses incompatible with commercial SaaS distribution.

---

## 13. Security Scanning & Supply Chain `[CONFIRMED]` / `[PROPOSED]`

- **SAST:** `Semgrep` / GitHub CodeQL in CI for TS and Python.
- **SCA (Dependency Vulnerabilities):** `pnpm audit` / `pip-audit` / `Trivy` (fail on critical/high unmitigated CVEs).
- **Container Scanning:** `Trivy` image scan before pushing to registry; use minimal non-root base images (`distroless` or slim).
- **Secret Scanning:** `gitleaks` in pre-commit and CI.
- **IaC Scanning:** `checkov` or `tfsec` on Terraform/OpenTofu configs.
- **External Pen-Testing:** Mandatory prior to large-scale commercial / government production onboarding.

---

## 14. CI/CD Pipeline Standard `[PROPOSED]`

- **Platform:** **GitHub Actions** (assumed baseline; portable scripts where possible).
- **Path-Filtered Pipelines:** Leverage Turborepo + path filters so changes in `docs/` or `compute-py/` only execute relevant checks while always running security/secret scans.
- **Required PR Stages:** `Secret Scan → Lint & Format → Typecheck → Contract Lint/Codegen Check → Unit & Integration Tests (incl. RLS) → Build → SAST/SCA`.
- **Deployment Flow:** Merge to `main` → auto-deploy to `dev` → promoted tag/approval to `staging` → gated production deploy (`prod`) with automated smoke tests and documented rollback steps.
- **No Manual Prod Changes:** All production infrastructure and config changes flow through IaC + CI/CD (break-glass changes audited and reconciled immediately).

---

## 15. Documentation Standards `[CONFIRMED]`

- **Docs-as-Code:** Keep architecture, ADRs, runbooks, and standards versioned in Git alongside code.
- **ADR Discipline:** Any change affecting module boundaries, data storage, security posture, or external infrastructure requires a new or amended ADR in [TECHNICAL_DECISIONS.md](file:///c:/EVENTVERSE-AI/TECHNICAL_DECISIONS.md) before merge.
- **Status Labels:** Preserve explicit tags (`[CONFIRMED]`, `[PROPOSED]`, `[ASSUMPTION]`, `[DEFERRED]`).
- **Operational Runbooks:** Required for every production service covering alerts, failure modes, backup/restore, key rotation, and incident escalation before live-event use.

---

## 16. Code Review Checklist `[PROPOSED]`

Every reviewer verifies:
1. **Correctness & Edge Cases:** Does it handle nulls, timezones (`IANA`), retries, and empty/error states?
2. **Tenant & AuthZ Safety:** Is `tenant_id` enforced via RLS and caller permissions? Any privilege-escalation or IDOR risk?
3. **Boundaries & Contracts:** Are module boundaries respected? Do API/event changes match `/contracts`?
4. **AI Safety (if applicable):** Are untrusted inputs delimited from instructions? Are tool allow-lists and human-approval gates enforced?
5. **Observability & Errors:** Structured logs (no PII), correlation IDs, RFC 9457 errors?
6. **Tests & Simplicity:** Are tests meaningful and passing? Is this the simplest maintainable solution?
