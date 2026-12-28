# `@eventverse/shared-config`

Private, zero-dependency workspace package providing reusable TypeScript compiler presets for **EVENTVERSE AI**.

## Available Presets

- **`@eventverse/shared-config/tsconfig/base`** — Strict, modern shared compiler defaults (no implicit `any`, `strictNullChecks`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, source maps, declaration maps).
- **`@eventverse/shared-config/tsconfig/node`** — Extends `base` for Node.js LTS backend services (`NodeNext` module resolution, `node` types).
- **`@eventverse/shared-config/tsconfig/web`** — Extends `base` for browser/PWA clients (`ESNext` + `Bundler` resolution, DOM libs, `react-jsx`, `noEmit: true`).

## Rules

- Keep frontend (`web`) and backend (`node`) compiler targets cleanly separated.
- Do not add runtime dependencies or domain logic to this package.
- Changes affecting strictness across workspaces require code review approval.
