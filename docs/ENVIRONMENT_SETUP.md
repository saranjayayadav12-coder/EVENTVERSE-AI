# Local Development Environment Status — EVENTVERSE AI

**Version:** 0.4.0-impl-ready-baseline
**Last Verified:** 2026-12-28
**Host Inspected:** Microsoft Windows 11 Home Single Language (Build `26200`, 64-bit)

This document records the **actual verified toolchain status** on the development machine, distinguishing installed tools from configured/pending installations and known Windows compatibility notes.

---

## 1. Tool Status Matrix

| Tool | Required Baseline | Actual Status | Detected Version / Location | Category |
|---|---|---|---|---|
| **Git** | Git 2.x | Installed & Verified | `2.55.0.windows.5` (`...\Git\cmd\git.exe`) | Installed & Verified |
| **Node.js** | Active LTS (`>=24.0.0`) | Installed & Verified | `v24.21.0` (`C:\Program Files\nodejs\node.exe`) | Installed & Verified |
| **npm** | Bundled with Node | Installed & Verified | `11.19.0` | Installed & Verified |
| **Corepack** | Bundled with Node | Installed & Verified | `0.36.0` | Installed & Verified |
| **Python** | Python `>=3.12` | Installed & Verified | `3.12.10` (`python` / `py -V:3.12`) | Installed & Verified |
| **`uv`** | Latest stable | Installed & Verified | `0.13.12` (`...\Python312\Scripts\uv.exe`) | Installed & Verified |
| **pnpm** | `12.31.0` (pinned in `package.json`) | Installed & Verified | `12.31.0` (activated via Corepack) | Installed & Verified |
| **Turborepo** | `2.11.17` (declared in `package.json`) | Installed & Verified | `2.11.17` (`@turbo/windows-64@2.11.17`, locked in `pnpm-lock.yaml`) | Installed & Verified |
| **Docker & Compose** | Docker Engine / Desktop | **Not installed** | Not found on `PATH` | Still Requiring Installation |

---

## 2. Files Configured in This Stage

- [.nvmrc](file:///c:/EVENTVERSE-AI/.nvmrc) — Pins Node.js major version `24`.
- [.python-version](file:///c:/EVENTVERSE-AI/.python-version) — Pins Python version `3.12`.
- [package.json](file:///c:/EVENTVERSE-AI/package.json) — Root private workspace manifest pinning `pnpm@12.31.0`, `turbo: 2.11.17`, and root task scripts.
- [pnpm-workspace.yaml](file:///c:/EVENTVERSE-AI/pnpm-workspace.yaml) — Declares JS/TS workspaces (`apps/*`, `services/core-ts`, `packages/*`).
- [turbo.json](file:///c:/EVENTVERSE-AI/turbo.json) — Turborepo v2 `tasks` pipeline config.
- [services/compute-py/pyproject.toml](file:///c:/EVENTVERSE-AI/services/compute-py/pyproject.toml) — Python 3.12+ `src/` package (`eventverse-compute-py`) with minimal runtime deps (`fastapi`, `uvicorn`, `pydantic`, `pydantic-settings`) and dev tools (`ruff`, `mypy --strict`, `pytest`), locked in `services/compute-py/uv.lock` and verified in isolated `.venv` (no ML/LLM/OR-Tools libraries installed).
- [services/core-ts/package.json](file:///c:/EVENTVERSE-AI/services/core-ts/package.json) — TypeScript Core Platform foundation (`@eventverse/core-ts`, Fastify `5.12.10`, Zod `4.6.7`, ESLint `10.17.0`, Prettier `3.10.3`, Vitest `5.1.2`, TypeScript `5.9.3`), extending `@eventverse/shared-config/tsconfig/node` with `/health/live` and `/health/ready` only (no DB/Redis/NATS/auth/business modules yet).
- [apps/web-pwa/package.json](file:///c:/EVENTVERSE-AI/apps/web-pwa/package.json) — React `19.3.1` + Vite `8.4.6` + React Router `7.18.8` + `vite-plugin-pwa@2.0.0` frontend foundation (`@eventverse/web-pwa`), extending `@eventverse/shared-config/tsconfig/web` with CSS design tokens, light/dark themes, route shells (`/`, `/organiser`, `/participant`, `/admin`), and RFC 9457 API client (no auth/business UI/API caching yet).

---

## 3. Recommended Manual Actions Before Next Stage

> [!IMPORTANT]
> No system-level software or global tools were installed automatically.

1. **Install Docker Desktop for Windows (WSL 2 backend):** Required before standing up local backing services (`PostgreSQL 16 + PostGIS + pgvector`, `Redis`, `NATS JetStream`) and running **Testcontainers** integration tests.
2. *(Optional note)* `pnpm` (`12.31.0`) and `turbo` (`2.11.17`) are now installed and verified; `pnpm-lock.yaml` is generated. Child JS/TS workspace packages (`apps/web-pwa`, `services/core-ts`, `packages/shared-config`) do not contain `package.json` manifests yet.

---

## 4. Known Windows Compatibility Issues

1. **`python3` resolves to Microsoft Store stub:** On this machine, `python3` invokes `C:\Users\Saranjaya\AppData\Local\Microsoft\WindowsApps\python3.exe` and fails. Always use **`python`**, **`py -3.12`**, or **`uv run`** in scripts and documentation.
2. **Line Endings:** Enforced via `.gitattributes` (LF for scripts/code/docs, CRLF for `.ps1`/`.bat`/`.cmd`).
3. **Turbo TUI:** Set `"ui": "tui"` in `turbo.json` for interactive terminals; CI runs non-interactively automatically.
