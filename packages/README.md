# `packages/`

Shared, framework-agnostic libraries and workspace tooling configurations.

- **`shared-config/`** — Shared TypeScript (`tsconfig`), ESLint (flat config), Prettier, and baseline tooling presets consumed across TypeScript workspaces.

Do not place domain business logic inside `packages/shared-config/`.
