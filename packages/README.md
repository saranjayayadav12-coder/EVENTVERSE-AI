# `packages/`

Shared, framework-agnostic libraries and workspace tooling configurations.

- **`shared-config/`** (`@eventverse/shared-config`) — Private, zero-dependency package providing shared TypeScript (`base`, `node`, `web`) presets consumed across TypeScript workspaces.

Do not place domain business logic inside `packages/shared-config/`.
