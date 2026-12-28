# CI Pipeline — EVENTVERSE AI

**Version:** 0.4.0-impl-ready-baseline
**Workflow File:** [`.github/workflows/ci.yml`](file:///c:/EVENTVERSE-AI/.github/workflows/ci.yml)

---

## 1. Triggers & Permissions

- **Triggers:**
  - `pull_request` targeting `main`
  - `push` to `main`
  - `workflow_dispatch` (manual trigger)
- **Permissions:** Least-privilege `contents: read` at workflow scope.
- **Concurrency:** Automatically cancels superseded runs on the same branch/ref.

---

## 2. Jobs & Quality Gates

| Job | Checks Executed |
|---|---|
| **`typescript`** | `pnpm install --frozen-lockfile`, `turbo run build`, `turbo run typecheck`, `turbo run lint`, `turbo run format:check`, `turbo run test`, `pnpm audit --prod` |
| **`python`** | `uv sync --locked`, `ruff check .`, `ruff format --check .`, `mypy .`, `pytest`, `uv export` + `uvx pip-audit` |
| **`contracts`** | `node infrastructure/scripts/validate-contracts.mjs`, Spectral (`@stoplight/spectral-cli@6.17.1`) for OpenAPI 3.1 & AsyncAPI 3.0, `ajv-cli@5.0.0` Draft 2020-12 meta-schema compilation |
| **`security`** | Full-history secret scanning via `gitleaks/gitleaks-action@v2` |

All jobs fail fast when any mandatory check fails.

---

## 3. Running Equivalent Checks Locally

```powershell
# TypeScript monorepo
pnpm install --frozen-lockfile
pnpm exec turbo run build
pnpm exec turbo run typecheck
pnpm exec turbo run lint
pnpm exec turbo run format:check
pnpm exec turbo run test
pnpm audit --prod

# Python compute service
uv sync --locked --directory services/compute-py
uv run --directory services/compute-py ruff check .
uv run --directory services/compute-py ruff format --check .
uv run --directory services/compute-py mypy .
uv run --directory services/compute-py pytest

# Contract structural & $ref validation
node infrastructure/scripts/validate-contracts.mjs
```

---

## 4. Known Dependency Advisories & Limitations

- **Dev-only JS/TS advisories (3 moderate):** `pnpm audit` (including `devDependencies`) currently flags 3 moderate advisories in `apps/web-pwa` transitive build-time dependency **`vite-plugin-pwa > workbox-build > glob@11.1.0 > minimatch`** (`GHSA-g3hv-75wg-m249`, `GHSA-3g3m-2fjr-6pw4`, `GHSA-c859-jr93-m5j4`). These are **not** bundled into `dist/` or shipped in production runtime. CI gates on **`pnpm audit --prod`** (0 vulnerabilities) while tracking upstream `workbox-build` updates.
- **GitHub-hosted verification pending:** The workflow has not yet executed on GitHub Actions because commits are not pushed automatically. Verify the first live run after pushing.
- **Remote `pip-audit` & `gitleaks`:** Executed in GitHub Actions; not installed locally on this Windows machine.
