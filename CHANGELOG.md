# Changelog

All notable changes to the **Stafy Web App** are documented here, newest first.
Format loosely follows [Keep a Changelog](https://keepachangelog.com); this
project uses `Added` / `Changed` / `Fixed` / `Removed` from v0.2.0 onward.

## [0.3.3] - 2026-12-30

### Changed

- **Durations** are shown in hours and minutes ("1h 20m") everywhere, including
  the PDF report and the CSV exports.

### Fixed

- The amount of each entry is rounded the same way as on the server, so lists,
  totals and reports agree.
- "Pontaj nou" can be saved when opened from a direct link or after a refresh.
- Adding an entry for a day when the person was not in the company explains why
  it is refused.
- The audit log names more actions in Romanian, such as an added entry and a
  deleted rate.

### Added

- Tests for entry pay and duration formatting (`pnpm test`).

## [0.3.2] - 2026-12-21

### Changed

- **Code organisation (no behaviour change)** - the whole app is now organised
  by feature under `src/features/`: announcements, subscription,
  company-settings, auth (with onboarding), admin and the shared
  `time-tracking` domain (employee hours, rates, monthly figures) join the
  features already migrated. `src/pages/` keeps only the 404 page and the
  dev-only tests page.
- Feature dependency cycles removed: the seasonal admin form moved into the
  admin console, the "Efecte" setting moved into Settings, and the shared
  settings-style buttons moved to `components/ui/buttons.ts`.

### Removed

- Unused `useTeam` hook.

## [0.3.1] - 2026-12-18

### Added

- **Admin overview** - usage-based figures (active users, who clocked,
  manager-only, inactive), time entries and hours per day, week or month,
  weekday by hour heatmap, monthly retention.
- **Companies needing attention** - a "Necesită atenție" filter on the
  Companies page with a reason per company; the overview links to it.
- **Seasonal messages** - each dated greeting is a collapsible row with
  editable start and end dates and a note on which message wins when periods
  overlap.

### Changed

- Admin sign-ups chart counts users only.
- Default greeting dates follow the current schedule; "Între sărbători" is
  removed.

### Fixed

- **Editing a time entry from History did nothing on phones** - two save forms
  shared one id, so "Salvează modificările" submitted the empty one.
- Swiping inside a sheet no longer changes the month behind it.
- The manager's entry correction dialog resets on each open and accepts dates
  up to 7 days ahead, like the API.

## [0.3.0] - 2026-12-17

### Added

- **Redesign** - the whole app has a new look: new shared components (tabs,
  sheets, month picker, segmented control, toasts with swipe and actions),
  responsive layouts, new sign-in background and improved accessibility.
- **Team page** - members and invitations in one page with tabs.
- **Dashboard** - redesigned with day, activity and hour breakdown charts and a
  month-by-month evolution.
- **Live timer** - start, switch activity and stop from the personal workspace.
- **Rates from a chosen day** and manual rate per entry, entry notes and
  restoring deleted entries.
- **Feedback** - send a bug, idea or other message from inside the app; offline
  banner when the connection drops.
- **Seasonal effects** - optional seasonal visuals, managed by the admin and
  switchable off in Settings.
- **Guided tour** for new users.
- **Install as an app** (PWA) improvements.
- **Data erasure** - delete company data or your own account from Settings.

### Changed

- Employee profile and personal workspace reworked.
- Sign-in stays across browser restarts, with a fallback where local storage is
  unavailable.
- Query errors are shown consistently across pages.

## [0.2.1] - 2026-11-17

### Added

- **Theme switch animation** - the new theme grows as a circle from the toggle
  that was clicked (with a short colour fade where the browser lacks View
  Transitions), and the sun and moon icons rotate and scale into each other.
  Respects reduced-motion settings.

### Fixed

- Assorted small fixes and polish across the app: layout and responsiveness
  tweaks, clearer consent and error messages, and smoother handling of
  edge cases in registration and time entries.

## [0.2.0] - 2026-11-13

### Added

- **Admin console** (`/admin/*`) - companies table and detail panel, accounts,
  audit section, announcements editor with live preview, and an infrastructure
  monitoring page.
- **Announcements** - modal shown to users on login and in-app.
- **Legal acceptance** - checkbox at registration and a blocking screen for
  existing users until the Terms and Privacy Notice are accepted.
- **Dark mode** with a theme toggle.
- **Mobile-friendly** onboarding, workspace navigation and admin layouts.
- **History tab** - KPI cards for the selected month; worked days computed in the
  attendance month hook.

### Changed

- Registration pre-fills the email from the invitation link and reports time
  entry overlaps clearly.
- Monetary labels state that amounts are gross.
- Romanian UI copy rewritten naturally, without em dashes in sentences.
- The app is excluded from search engine indexing.

## [0.1.0] - 2026-08-27

First release. Manager and internal-admin web dashboard for Stafy —
React + Vite + TypeScript, Tailwind v4 + DaisyUI v5, TanStack Router + Query.
Consumes the Stafy backend under `/api/v1`.

### Added

- **Authentication** — email/password sign-in and registration, with a
  mandatory once-per-manager onboarding step (organization name / city / address
  + job title) and a recovery flow for interrupted sign-ups. `admin` accounts
  are confined to the Settings page; every other route redirects them there.
- **Dashboard** — company-wide monthly overview: period navigation, KPI strip,
  activity-breakdown donut, and a top-5 employees table.
- **Team** — searchable grid of employee cards showing this month's hours,
  delta, estimated pay, and activities. CSV export of the full roster. Invite
  action.
- **Employee profile** — per-employee page with a header card and three tabs:
  Attendance (time entries), Rates (per-activity hourly rates, editable on the
  employee's behalf), and History (5-month hours and pay chart).
- **Invitations** — send-invitation form, pending / accepted / expired summary
  tiles, and a table of every non-cancelled invitation with resend and cancel
  actions.
- **Reports** — two-column payroll report generator: period / employee /
  options / bonus editor on the left, live A4 PDF preview on the right. The PDF
  is rendered and downloaded client-side; the same document tree drives both the
  preview and the file. Body text uses an embedded font with Romanian
  diacritics.
- **Settings** — six sections:
  - **Account** — personal name.
  - **Company** — own company's name, city, address (blocked if the manager
    joined the company by invitation rather than owning it).
  - **Activities** — company activity list with inline rename and add.
  - **Audit** — filterable feed of sensitive company actions (action type, date
    range; admins also get a company filter and column), with pagination.
  - **Security** — password-reset email trigger and a danger zone.
  - **Admin** (admin accounts only) — cross-company KPI cards, a signups-over-
    time chart, an invitation-status funnel, and a time-entries-over-time chart.
    Hidden entirely from the nav for non-admins.
- **API client** — generated from the backend's OpenAPI schema via Orval,
  routed through a custom mutator that attaches the auth token. Regenerate with
  `pnpm run gen` (or `just gen-api` from the workspace root).
- **Error tracking** — Sentry with an error boundary; source maps upload at
  build time on the deploy platform. Disabled locally when no DSN is set.
- **Styling** — a single custom DaisyUI `"stafy"` theme (CSS-first, no JS
  config); no per-component CSS files.
- **Localization** — Romanian throughout.

### Known limitations

- No test suite yet.
- Requires `VITE_API_URL` set on the deploy platform (local falls back to
  `http://127.0.0.1:8000`).
