# `@eventverse/core-ts`

TypeScript (**Node.js >=24**, **Fastify 5**, **ESM**) Core Platform modular monolith foundation (`ADR-001`, `ADR-002`, `ADR-012`, `ADR-019`, `ADR-020`).

_(Infrastructure baseline only — no business modules, auth, database, Redis, NATS, AI, or payment integrations are implemented yet.)_

## Directory Structure

```text
services/core-ts/
├── src/
│   ├── app/
│   │   ├── build-app.ts          # Encapsulated Fastify factory (testable via inject())
│   │   └── register-routes.ts    # Operational route registration (separate from future /api/v1)
│   ├── config/
│   │   └── env.ts                # Centralised Zod env validation (fail-fast)
│   ├── common/
│   │   ├── errors/app-error.ts   # Typed AppError & RFC 9457 Problem Details helper
│   │   ├── logging/logger-options.ts # Structured JSON logger with secret header redaction
│   │   └── types/fastify.d.ts    # Fastify module augmentation
│   ├── plugins/
│   │   ├── correlation-id.ts     # x-correlation-id UUID validation/generation & echo
│   │   ├── error-handler.ts      # Centralised RFC 9457 error & 404 handlers
│   │   └── health.ts             # /health/live & /health/ready (actual app state only)
│   ├── modules/                  # Reserved for future modular monolith domains
│   └── server.ts                 # Standalone server startup & graceful shutdown
└── tests/
    ├── unit/env.test.ts
    └── integration/app.test.ts
```

## Environment Variables

Copy `.env.example` to `.env` for local overrides (`.env` is gitignored).

| Variable              | Allowed / Type                                               | Default              | Description                       |
| --------------------- | ------------------------------------------------------------ | -------------------- | --------------------------------- |
| `NODE_ENV`            | `development \| test \| staging \| production`               | `development`        | Runtime environment               |
| `HOST`                | non-empty string                                             | `127.0.0.1`          | Bind host                         |
| `PORT`                | integer `0–65535`                                            | `3000`               | Bind port                         |
| `LOG_LEVEL`           | `fatal \| error \| warn \| info \| debug \| trace \| silent` | `info`               | Structured log level              |
| `SHUTDOWN_TIMEOUT_MS` | integer `1000–60000`                                         | `10000`              | Forced-exit shutdown grace window |
| `SERVICE_NAME`        | string `1–64`                                                | `eventverse-core-ts` | Service identifier in logs/health |

## Commands (from repo root or package directory)

```powershell
pnpm --filter @eventverse/core-ts dev
pnpm --filter @eventverse/core-ts build
pnpm --filter @eventverse/core-ts typecheck
pnpm --filter @eventverse/core-ts lint
pnpm --filter @eventverse/core-ts format:check
pnpm --filter @eventverse/core-ts test
pnpm --filter @eventverse/core-ts test:unit
pnpm --filter @eventverse/core-ts test:integration
```

## Known Limitations & Validation Boundary (`ADR-020`)

- **OpenAPI 3.1 / JSON Schema Draft 2020-12:** Fastify defaults to Ajv Draft-07. Shared schemas in `contracts/json-schema/` are **not** registered yet; `Ajv2020` (`ajv/dist/2020` + `ajv-formats`) will be explicitly configured when `/api/v1` endpoints are introduced.
- **Health Readiness:** `/health/ready` reports `dependencies: {}` and flips to `503` during graceful shutdown. It intentionally does **not** report PostgreSQL, Redis, or NATS as healthy before those services are integrated.
