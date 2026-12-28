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
| **pnpm** | `12.31.0` (pinned in `package.json`) | **Not enabled yet** | Not found on `PATH` | Requires Enablement |
| **Turborepo** | `2.11.17` (declared in `package.json`) | **Configured, not installed** | Pending `pnpm` enablement + `pnpm install` | Proposed / Pending Install |
| **Docker & Compose** | Docker Engine / Desktop | **Not installed** | Not found on `PATH` | Still Requiring Installation |

---

## 2. Files Configured in This Stage

- [.nvmrc](file:///c:/EVENTVERSE-AI/.nvmrc) — Pins Node.js major version `24`.
- [.python-version](file:///c:/EVENTVERSE-AI/.python-version) — Pins Python version `3.12`.
- [package.json](file:///c:/EVENTVERSE-AI/package.json) — Root private workspace manifest pinning `pnpm@12.31.0`, `turbo: 2.11.17`, and root task scripts.
- [pnpm-workspace.yaml](file:///c:/EVENTVERSE-AI/pnpm-workspace.yaml) — Declares JS/TS workspaces (`apps/*`, `services/core-ts`, `packages/*`).
- [turbo.json](file:///c:/EVENTVERSE-AI/turbo.json) — Turborepo v2 `tasks` pipeline config.
- [services/compute-py/pyproject.toml](file:///c:/EVENTVERSE-AI/services/compute-py/pyproject.toml) — Minimal Python 3.12+ config (`dependencies = []`, `ruff`, `mypy --strict`, `pytest`).

---

## 3. Recommended Manual Actions Before Next Stage

> [!IMPORTANT]
> No system-level software or global tools were installed automatically.

1. **Enable `pnpm` via Corepack** (already bundled with Node.js `v24.21.0`):
   ```powershell
   corepack enable
   corepack prepare pnpm@12.31.0 --activate
   pnpm --version
   ```
   *(If Windows blocks global shims without elevation, run in an Administrator PowerShell or install via `npm install -g pnpm@12.31.0`.)*
2. **Install `turbo` lockfile** (after enabling `pnpm` and approving dependency installation):
   ```powershell
   pnpm install
   pnpm exec turbo --version
   ```
3. **Install Docker Desktop for Windows (WSL 2 backend):** Required before standing up local backing services (`PostgreSQL 16 + PostGIS + pgvector`, `Redis`, `NATS JetStream`) and running **Testcontainers** integration tests.

---

## 4. Known Windows Compatibility Issues

1. **`python3` resolves to Microsoft Store stub:** On this machine, `python3` invokes `C:\Users\Saranjaya\AppData\Local\Microsoft\WindowsApps\python3.exe` and fails. Always use **`python`**, **`py -3.12`**, or **`uv run`** in scripts and documentation.
2. **Line Endings:** Enforced via `.gitattributes` (LF for scripts/code/docs, CRLF for `.ps1`/`.bat`/`.cmd`).
3. **Turbo TUI:** Set `"ui": "tui"` in `turbo.json` for interactive terminals; CI runs non-interactively automatically.
