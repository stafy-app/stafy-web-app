# UI Guidelines

This document records frontend UI conventions as they are established. Add decisions here when they become reusable rules, so they do not live only in feature docs or chat history.

Until a section exists here, the source of truth for design tokens is `src/App.css` (the DaisyUI `"stafy"` theme):

- **Primary**: `#FF6B00` (brand orange) — actions, focus, brand
- **Neutrals**: slate scale (`--color-ink`, `--color-ink-soft`, `--color-ink-muted`, `--color-line`, `--color-surface`, `--color-surface-2`, `--color-page`)
- **Semantic**: success `#16A34A`, warning `#EAB308`, error `#DC2626`, info `#2563EB` (each with a `-soft` tint)
- **Typography**: Inter, scale from `--text-eyebrow` (11px) to `--text-display` (44px)
- **Shadows**: `--shadow-xs` through `--shadow-pop`, plus `--shadow-focus` tied to `--color-primary-ring`

## Dark mode

Two DaisyUI themes in `src/App.css`: `"stafy"` (light) and `"stafy-dark"`, defining the same tokens, so a component styled with tokens (`bg-base-*`, `var(--color-surface)`, `var(--color-ink)`, ...) is correct in both with no `dark:` variants. Rules:

- Never `bg-white`, `text-black` or a raw hex for a surface or text. Translucent overlays use `color-mix(in srgb, var(--color-surface) N%, transparent)`.
- Primary-coloured text on a soft surface is `var(--color-primary-text)`; `--color-primary-active` is the pressed-button fill only.
- The theme is `data-theme` on `<html>`; a preference of `light`, `dark` or `system` (default) lives in `localStorage` (`stafy-theme`). Switch: icon button in `Topbar` and `AdminSidebar`, three-way picker in Account settings and the admin account page.
- Intentionally light in both themes: the payroll PDF and its preview frame (`ReportDocument`, `ReportsPage`).

## Motion

Motion is short and always optional: every animation or transition carries `motion-reduce:transition-none` (or sits behind a `prefers-reduced-motion` check) so it becomes an instant change. Default easing is `var(--ease-out)`. Theme switch values:

- **Page and chart motion** (utilities in `App.css`, all inside `prefers-reduced-motion: no-preference`, stagger with an inline `animationDelay`): `page-in` (the `AppLayout` wrapper, re-keyed per page; Team and Invitations share one key so a tab switch keeps state), `item-in` (list rows), `fade-soft`, `grow-y`/`grow-x` (bars), `draw` (stroke path; the element needs `pathLength="1"`), `pop` (dots), `chart-tip` (floating tooltip, used by `ChartTip`). Re-key the SVG or list when its data changes so it plays again. Numbers that are the hero count up through `useCountUp` (shows the final value under reduced motion).
- **Hover without hover**: Tailwind's `hover:` never matches on touch, so something shown only on hover uses `hover-reveal` (hidden with a pointer, half visible on touch) plus `group-hover:opacity-100 group-focus-visible:opacity-100`, never a bare `opacity-0`.
- **`spotlight`**: soft light following the cursor on a card; the component sets `--mx`/`--my` on `pointermove` (see `KpiShell`), tint with `[--spot-color:…] [--spot-pct:…]`. Off on touch. `frosted` surfaces have the same light, fed by the one global listener in `src/lib/glassSpotlight.ts` (started in `App`, mouse only, off under reduced motion). Code that needs the preference calls `prefersReducedMotion()` from `src/lib/motion.ts`; Recharts charts pass `isAnimationActive={!prefersReducedMotion()}`.
- **Circular reveal** (`setThemePreference(next, origin)` in `src/lib/theme.ts`): 650 ms, `--ease-out`, `clip-path` circle growing from the centre of the clicked control to the farthest viewport corner (`--vt-x`/`--vt-y`/`--vt-r` set on `<html>`), via `document.startViewTransition`. Any theme switch from a click should pass an `origin`.
- **Colour fade** (fallback, no View Transitions API or no origin): 300 ms on `background-color`, `color` and `border-color`, through a temporary `html.theme-fading` class removed after 350 ms. Never leave it on permanently, it would slow every hover.
- **Toggle icon** (`ThemeToggleButton`): sun and moon stacked in one button, swapped by rotating 180° and scaling to 0 with opacity, 500 ms, `cubic-bezier(0.34, 1.56, 0.64, 1)` (slight overshoot); the button shrinks to `scale-90` while pressed.
- **Tailwind v4 trap**: `rotate-*` and `scale-*` set the `rotate`/`scale` CSS properties, not `transform`, so the transition must list them (`transition-[rotate,scale,opacity]`); `transition-[transform,...]` leaves them jumping instantly.

## Signed-out screens

Login, register, complete-registration and onboarding share the `src/features/auth/components/` kit: warm canvas with two soft brand glows, a white `rounded-[24px]` card, soft filled inputs with the brand focus ring, and a full-width pill primary button. Login and register add a dark brand panel on wide screens. Details in `docs/modules/auth.md` UI / Layout.

## Query and mutation states

Every query-backed page or section distinguishes an unresolved request, a failed request, a successful empty result, and successfully loaded data. These are separate states, not interchangeable fallbacks.

- **Initial loading:** while an enabled query has no data and is fetching, show a skeleton shaped like the content (`SkeletonView` + `Skeleton`/`SkeletonCard`/`SkeletonPanel`/`SkeletonRows` in `components/ui/Skeleton.tsx`, one `*Skeleton` component per page beside it, same grid as the page; hidden for the first 150 ms, then a fade; the loaded content enters with `fade-soft`). Session gates use `FullscreenLoader` (the Stafy mark, pulsing). A small `loading-spinner` is only for buttons that run an action. Lists and tables use `ListSkeleton`, settings forms `FormSkeleton`; page-shaped ones are `DashboardSkeleton`, `HomeSkeleton`, `HistorySkeleton`, `EmployeeSkeleton`. A page fed by several queries (Acasă, Istoric, the employee page) shows one skeleton until all of them have data, so its parts appear together; when only the month changes, the old figures stay on screen dimmed (`placeholderData`, via the hooks' `keepPrevious` flag and `lib/keepWhileSame` for per-employee keys) instead of falling back to the skeleton. Checks that decide whether something appears at all (incoming invitations, login announcements) render nothing while they run. The admin console keeps `QueryFeedback kind="loading"` (its own look, untouched by the redesign). Do not render `0`, an empty chart, or an empty table as though it were the server result.
- **Failure without data:** show a clear Romanian error message in the affected page or section. Offer a retry action when retrying the query is useful. Use `QueryFeedback` for shared loading/error/warning presentation, the helpers in `src/services/apiErrors.ts`, and feature-specific error maps where needed; do not show raw Axios errors or exception text.
- **Successful empty result:** show an intentional empty state only after the request succeeds and confirms there are no rows or values.
- **Successfully loaded data:** render the returned values, including real zero values. Do not substitute defaults for data that is still loading or failed.
- **Refetch failure with cached data:** keep the last successful data visible and show a non-blocking warning that refresh failed. Do not replace good cached data with an empty state.
- **Independent queries:** render loading and error feedback in the section that depends on each query. Block the whole page only when the missing request is required to make the page usable.
- **Disabled queries:** a query disabled by design (for example, until an employee is selected) is not loading. Show the relevant selection prompt or neutral precondition state instead of a spinner or an error.
- **Mutations:** disable only the affected action while it is pending and provide clear success/failure feedback. Put validation errors beside their fields; use a toast for operation-level feedback, following the shared error helpers and existing Romanian copy rules.

For TanStack Query v5, `isLoading` identifies an initial fetch with no data. A disabled query can be `isPending` without fetching, so do not treat `isPending` alone as proof that a request is underway. When a query can refetch while keeping previous data, handle `isError` together with the presence of data so the page can retain that data and show a warning.

## Shared UI primitives (`src/components/ui/`)

Short names, Tailwind classes over the registered tokens (`bg-surface`, `text-ink-muted`, `border-line`, `shadow-float`, `frosted`), no inline style except values only known at runtime. `StatusDot` (state of a thing), `SoftTag` (property), `DeltaTag` (change in a figure), `Empty` (the one empty state), `InfoTip` (explanations live in an "i", not as helper text), `Sheet` (native `<dialog>`: bottom sheet on phones, centred dialog from `md`; keep `title`/`children` passed while closed so the exit animation keeps its content), `Tabs` (underlined, switches page sections), `Segmented` (switches how one card is viewed), `MonthPicker` (the only month selector). `Avatar` (initials in a soft primary circle, `size` in px), `Card` file: `CARD` (the one card surface, `radius-lg`), `CARD_HEAD`/`CARD_TITLE`/`CARD_SUB`, `Panel`. Never retype the surface classes. Names go through `getFullName`, months through `monthLabel`/`monthShort`/`dayLabel` (`utils/period.ts`), figures through `utils/format.ts`. Destructive actions that can be undone use `showToast(..., { action: { label: 'Anulează', onClick } })`.

## Tables (manager and personal shells)

Every desktop table uses `TH` and `TD` from `components/ui/rows.ts`: header 40 px (11 px uppercase, `text-ink-muted`, no wrap), cell 56 px, `px-4`, 13 px. Never write a local copy. The first column adds `pl-5` (header and cell) so every table lines up with its card's edge, the last may add `pr-3`/`pr-5`. A row that opens something is `row-hover` (pointer, hover wash, 2 px primary bar on the first cell) with `tabIndex={0}` and Enter support; its action buttons sit in `hover-reveal group-hover:opacity-100` and call `stopPropagation`. Money is right-aligned, a free-text column (Notă) takes the remaining width with `max-w-px truncate` and shows "—" when empty. The admin console keeps its own `AdminTable`. Phones show a list (`MOBILE_ROW`), not the table.

## Sheets, notices and tags

- `Sheet` focuses the dialog itself (`tabIndex={-1}`) when `showModal()` would otherwise focus something in its header, so a title's `InfoTip` never opens by itself. Anything new put in a sheet header must not rely on being focused first.
- `QueryFeedback` has a `floating` variant (frosted, shadow) for notices that must not push content down, like the stale-profile warning in `SessionGate`; a warning's first sentence becomes its title. Toasts on desktop are solid (`bg-surface` with a hairline ring), not frosted.
- `RateOverrideTag` ("Tarif modificat") marks an entry whose rate a manager set by hand; `EntryTotal` shows an entry's total with the change against the old amount (entry dialogs).
- An unknown address renders `pages/NotFoundPage` (router `defaultNotFoundComponent`).

## Admin console

The `/admin/*` console has its own calm look; the rules are in `docs/modules/admin-dashboard.md` UI / Layout. In short: a translucent grouped sidebar, a large page header on every page, one white `AdminSheet` per page or modal divided by hairlines (never cards in cards), `StatusDot` for state, `AdminTable` for every table (dense, one line per row, plain header over a darker rule), `AdminSegmented` for tabs and periods, one standard modal size. Secondary text is `ink-soft` (the layout re-points `--color-ink-muted` inside the console); `ink-muted` stays for placeholders and disabled states elsewhere. Admin-only restyling goes in admin components, never in the shared look the manager shell uses.

## UI copy

All visible text is Romanian, short, and addressed to the reader as „tu” (second person singular), in the same tone as the landing site:

- No em dash („—”) or `--` inside a sentence. Split into two sentences, or use a comma, a colon or parentheses. A lone „—” is allowed only as the empty-value placeholder in a table cell or field.
- Plain words over formal ones: „Alege”, „Setează”, „Descarcă” rather than „Selectează”, „Configurează”, „Exportă”; no „Te rog”.
- Failure messages start with „Nu am putut …” and end with a period; success toasts are a short past participle („Pontaj salvat.”).
- Romanian over English wherever a Romanian word exists, adapted rather than translated word for word: „Acasă” (not Dashboard), „angajați” (not „oameni”/roster), „funcție” (not job title), „Stare” (not Status), „Descarcă CSV” (not Export). „owner”, „Audit”, „Trial”, the plan names (Solo, Mic, Standard, Mare, Pilot) and „email”, „CSV”, „PDF” stay as they are.

## Sections to fill in as they're decided

- Component conventions (buttons, cards, modals, empty states)
- Spacing / layout grid rules
- Chart styling conventions (once reports/dashboard charts are built)
- Form validation & field error display patterns

## Money amounts are gross

Every amount in the app is gross (brut): rates, subtotals, bonuses, totals, report PDF, CSV exports. Labels say so explicitly ("Total de plată (brut)", "Tarif brut (RON/h)", "Sumă brută"), and the Dashboard, Reports and rates page subtitles repeat it. New money labels must carry "brut" too.

## Durations

Every duration (screens, CSV, PDF) is written as "1h 20m" with `fmtH` (`utils/format.ts`), never as decimal hours. Chart axis ticks may stay whole hours ("8h").
