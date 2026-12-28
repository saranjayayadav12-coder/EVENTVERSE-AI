# `@eventverse/web-pwa`

React + TypeScript + Vite **Progressive Web App (PWA)** foundation for **EVENTVERSE AI** (`ADR-009`, `ADR-014`, `ADR-019`).

_(Architecture & design-system foundation only — no authentication flows, fake data, invented business endpoints, or full dashboards are implemented yet.)_

## Architecture & Directory Structure

```text
apps/web-pwa/
├── public/icon.svg               # SVG app icon placeholder (PNG 192/512 pending brand assets)
├── src/
│   ├── app/                      # App bootstrap & React Router definition
│   ├── assets/                   # Static bundled assets (reserved)
│   ├── components/
│   │   ├── layout/AppShell.tsx   # Semantic header, nav, skip-link, theme toggle, <main>
│   │   └── ui/                   # Reusable Button, Card, Badge, Input primitives
│   ├── config/env.ts             # Typed VITE_* runtime configuration
│   ├── features/                 # Reserved for future feature modules
│   ├── hooks/use-theme.ts        # Light/dark theme state (system pref + localStorage)
│   ├── lib/api-client.ts         # Centralised fetch client (correlation ID, AbortSignal, RFC 9457)
│   ├── routes/                   # Home, WorkspaceArea (/organiser, /participant, /admin), 404
│   ├── styles/                   # Design tokens & global accessible CSS
│   ├── types/                    # Reserved for shared frontend types
│   └── main.tsx                  # React root mount
└── tests/                        # Vitest + React Testing Library suites
```

## Environment Variables

Copy `.env.example` to `.env` for local overrides (`.env` is gitignored):

- `VITE_API_BASE_URL` — Core API origin (empty by default so relative paths work behind a proxy).
- `VITE_APP_NAME` — Shell display name (default: `EVENTVERSE AI`).

## Commands

```powershell
pnpm --filter @eventverse/web-pwa dev
pnpm --filter @eventverse/web-pwa build
pnpm --filter @eventverse/web-pwa typecheck
pnpm --filter @eventverse/web-pwa lint
pnpm --filter @eventverse/web-pwa format:check
pnpm --filter @eventverse/web-pwa test
```

## PWA & Offline Policy

- Configured via `vite-plugin-pwa` with `registerType: 'prompt'`.
- Precaches **static app-shell assets only** (`js`, `css`, `html`, `svg`, `woff2`).
- `runtimeCaching` is intentionally empty (`[]`) and `/api/*`, `/internal/*`, `/health/*` are excluded from `navigateFallback` so authenticated responses and PII are **never** cached.
- **Current offline capability:** Static shell loading only; offline event bundles (`MOD-10`) are planned for Phase 4.

## Accessibility & Design System

- Pure CSS custom properties (`tokens.css`) covering typography, 4px spacing scale, radius, elevation, responsive grid breakpoints, and light/dark themes.
- Semantic HTML landmarks, skip-to-content link, visible `:focus-visible` rings, associated form labels/`aria-invalid`/`aria-describedby`, textual prefixes on `Badge` (never colour-only status), and `prefers-reduced-motion` support.

## Known Limitations

- Raster PNG icons (`192x192`, `512x512`) are pending final brand design assets; currently ships with `public/icon.svg`.
- Authentication, tenant switching, and business API integrations are deferred to later milestones.
