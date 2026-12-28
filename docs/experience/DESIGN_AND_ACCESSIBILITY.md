# Design Direction, Responsive Strategy & Accessibility — EVENTVERSE AI

**Version:** 0.4.0-experience-architecture
**Status:** `[PROPOSED]` — Extends existing tokens in `apps/web-pwa/src/styles/tokens.css`

---

## 1. Visual Design Direction

- **Brand Personality:** *Intelligent, composed, authoritative, precise.* Feels like an aviation/energy operations platform refined for modern global event teams — never flashy consumer hype or cluttered legacy ERP.
- **Visual Principles:**
  1. **Information Hierarchy First:** Clear primary metric/action per panel; hairline borders (`--ev-border`) instead of heavy drop shadows.
  2. **Restrained Effects:** Flat crisp surfaces, minimal elevation (`--ev-shadow-sm/md`), **no** decorative gradients, **no** excessive glassmorphism, **no** gratuitous motion.
  3. **AI Provenance Cue:** Subtle cobalt outline/label (`[AI Proposal]`) distinguishes AI outputs from deterministic **`[System Verified]`** states.
  4. **Operational Calm:** Neutral slate canvas lets `Warning` and `Critical` alerts command immediate attention when real problems arise.

### Colour Direction (Aligned with `apps/web-pwa/src/styles/tokens.css`)
| Role | Light Theme | Dark Theme | Usage |
|---|---|---|---|
| Canvas / Surface | `#f5f7fa` / `#ffffff` | `#0b1120` / `#11192c` | Page ground, cards, drawers |
| Text Primary / Muted | `#0f172a` / `#475569` | `#f1f5f9` / `#a6b4cb` | High-legibility copy (exceeds WCAG AA) |
| Brand Accent | `#254edb` (Cobalt) | `#6b8bff` | Primary actions, active nav, focus rings |
| Semantic Status | Info / Success / Warning / Danger | High-contrast dark equivalents | Always paired with textual/icon prefix |

### Typography, Spacing, Iconography & Data Visualisation
- **Typography:** Sans-serif **`Inter`** (`'Segoe UI', system-ui` fallback) for crisp UI legibility; **`JetBrains Mono`** (`tabular-nums`) for IDs, timestamps, capacities, sensor counts, and financial/ESG figures so columns align cleanly during live scans.
- **Spacing & Radius:** Strict `4px` base grid (`--ev-space-1` through `--ev-space-12`); restrained radii (`4px` inputs/skip-link, `8px` buttons/nav, `12px` cards, `full` pills).
- **Iconography:** Monoline vector icons (`1.5px–2px` stroke, consistent `20px`/`24px` viewBox), always decorative (`aria-hidden="true"`) beside visible labels or paired with `aria-label`.
- **Data Visualisation:** Accessible categorical palette tested for colour-vision deficiency (deuteranopia/protanopia), direct data labels on critical charts, tabular fallback view on every chart, and **pattern/hatching + text** for zone density thresholds (`<70% Normal`, `70–85% Busy`, `>85% Critical`, `UNKNOWN Stale`).
- **Light & Dark Theme Strategy:** Light theme default for bright daylight venues/offices; **Dark theme** first-class for low-light command centres and night festivals (`[data-theme="dark"]`, persisted in `localStorage`, respecting `prefers-color-scheme`).

---

## 2. Responsive Experience Matrix

| Form Factor | Width | Primary Users | Navigation Model | Capabilities Requiring This Scale |
|---|---|---|---|---|
| **Desktop Command Centre** | `>=1280px` | Ops, Safety, Medical, Venue, Scheduler, Platform Admin | Expanded sidebar + multi-pane grid | Digital Twin + live overlays (`TWN-01`), Scenario Simulator (`TWN-02`), OR-Tools Timetable (`PLN-04`), Multi-panel Ops (`OPS-01`) |
| **Laptop Organiser Workspace** | `1024–1279px` | Owner, Organiser, Workforce Mgr, ESG Officer | Collapsible sidebar + 2–3 col grid | AI Planning (`PLN-01`), Budget (`PLN-03`), Roster (`WRK-01`), Analytics (`ESG-01`), Integrations (`SET-01`) |
| **Tablet Operational Interface** | `768–1023px` | Floor Leads, Stage Mgrs, Check-in Captains | Compact icon rail / drawer | Run-of-show (`PLN-05`), Dispatch (`WRK-02`), Incident detail (`SAF-02`), 2D Map pan/zoom |
| **Mobile Field Staff PWA** | `<768px` | Staff, Volunteers, Medics | 4-tab bottom bar + `More` | **Must be fully usable on mobile:** QR shift check-in, Task Ack, Zone map, Report Incident (`WRK-03`) |
| **Mobile Participant PWA** | `<768px` *(mobile-first)* | Attendees, Guests | 4-tab bottom bar | **Mobile-first:** Now/Next (`PRT-01`), Schedule (`PRT-02`), Wayfinding (`PRT-03`), QR Badge & Q&A (`PRT-04`) |

- **No horizontal page overflow** at `360px` width (wide data tables scroll inside their own keyboard-focusable container).

---

## 3. Accessibility & Usability Standards (WCAG 2.2 AA)

1. **Keyboard Navigation:** Every interactive control, modal, drawer, menu, and table action is reachable and operable via keyboard (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`, Arrow keys) with logical DOM tab order.
2. **Focus Management & Appearance (Target: WCAG 2.2 Level AA):**
   - **AA Required — `2.4.11` Focus Not Obscured (Minimum):** Focused elements must never be completely hidden by sticky headers, footers, or floating panels (`scroll-padding-top` applied globally). Focus moves into opened modals/drawers and returns to the trigger on close.
   - **AAA Informational Note — `2.4.13` Focus Appearance:** Our `2px` high-contrast `:focus-visible` ring (`offset: 2px`) is adopted as a usability best practice; however, **WCAG 2.2 Level AAA conformance is not claimed** — the product target remains **Level AA**.
3. **Target Size (WCAG 2.2 `2.5.8`):** Minimum `24×24 CSS px` everywhere; **`44×44 CSS px`** minimum on mobile Participant and Field Staff touch controls (gloved/walking use).
4. **Screen Reader Support:** Semantic HTML5 landmarks (`header`, `nav`, `main`, `section`, `aside`), proper heading hierarchy (`h1` per route), descriptive `aria-label`s, and `aria-current="page"` on active navigation.
5. **Colour Contrast:** `>= 4.5:1` for normal text, `>= 3:1` for large text, icons, borders, and focus indicators in **both** light and dark themes. Never communicate status by colour alone (always pair with `[Info]`/`[OK]`/`[Warn]`/`[Alert]` text or icon).
6. **Accessible Forms:** Explicit `<label htmlFor>`, inline `hint` and `error` linked via `aria-describedby`, `aria-invalid="true"`, `role="alert"` for validation errors, and helpful recovery instructions (no redundant re-entry per WCAG 2.2 `3.3.7`).
7. **Reduced Motion:** Global `@media (prefers-reduced-motion: reduce)` suppresses non-essential animations, transitions, and smooth scrolling.
8. **Accessible Charts & Maps:** Every chart offers an accessible summary + toggleable semantic data table. Digital Twin maps expose a **Zone Status List** alternative with keyboard selection and text-based **step-free accessible wayfinding** instructions.
9. **Error Communication:** Clear, calm, non-technical RFC 9457 error summaries with actionable next steps and copyable `correlation_id` for support escalation.
10. **Multilingual & RTL Readiness:** Full UTF-8 support, logical CSS properties (`margin-inline`, `padding-inline`, `inset-inline-start`) for future RTL languages, `IANA` timezone formatting, and layout buffers for longer translated labels (including major Indian languages).
11. **Emergency Alert Accessibility:**
    - `Critical` and `Emergency Override` banners use `role="alert"` / `aria-live="assertive"` so screen readers announce immediately; routine/operational notices use `aria-live="polite"`.
    - Maximum contrast banner paired with **explicit icon + severity word** (`CRITICAL`), concise imperative instruction (*"Exit Zone B via Gate C"*), timestamp, and high-contrast **Acknowledge** button (`>=48px` height on mobile).
    - Never rely solely on flashing visuals (no >3Hz strobe per `2.3.1`) or audio cues alone; support vibration + visual + screen-reader text together.
    - Displays persistent **`[STALE / OFFLINE]`** indicator whenever live connectivity drops so users never mistake outdated safety state for current truth.
