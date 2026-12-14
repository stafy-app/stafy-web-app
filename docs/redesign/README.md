# Redesign — analysis index

Source: `../../../stafy-design/` (export of the Claude Design project, 2026-12-11). Clickable React-in-browser prototype, mock data in `data.js`; run with `npx serve .` from that folder (`#login` / `#signup` for auth screens). It is a visual + behavioural reference, never code to copy.

This folder is **phase 1: analysis only**. Nothing here is implemented. Code rules (backend + frontend) and the feature/module refactor are decided in later phases, not in these files.

## Scope

| In | Out |
|---|---|
| App shell, Company mode (Acasă, Echipă + Invitații, Angajat, Rapoarte, Setări + Audit), Personal mode (`/me`) desktop + mobile incl. timer, Login / register / onboarding, guided tour, seasonal effects + glass | **Admin console** (`/admin/*`, `Admin*.jsx`, `Admin.html`, the "Sezoane" authoring page) — stays exactly as in production. `stafy-landing` (`Landing*.html`, `design_handoff_landing/`) — separate repo. `stafy-mobile` |

## Decisions already made

- Stack stays **Tailwind v4 + DaisyUI v5**, theme in `src/App.css`. The prototype's inline styles / `<style>` blocks / `colors_and_type.css` are a design-tool artifact: only values and tokens are carried over, never the CSS structure. No per-component CSS files, no JS Tailwind config.
- Terminology stays **employee / angajat**. Prototype names (`TEACHERS`, `TeacherDetail`, `teacherId`, `SCHOOL`) are legacy and are ignored.
- Implementation is **staged**; each stage re-organises the touched feature under `src/features/{feature}/` as it goes (existing gradual-migration rule).
- **The prototype is a visual reference only.** Layout, look and behaviour users see are taken from it; how it is built is ignored. Structure follows this app's own conventions (routes, features, hooks), not the prototype's.
- **Theme**: follows the OS (`system`): dark when the system is dark, light when it is light. The user can still pick Luminos / Întunecat / Sistem. (The prototype's hard dark default is not copied.)
- **No Google sign-in** for now: the "Continuă cu Google" buttons are not built.
- **Subscription stays in Setări** (owner/manager), restyled; it has no design of its own. In the personal shell it also stays (Setări/Profil) for a user not allocated to any company.
- **Job titles are removed from the product surface**: no Titluri de job settings section, no job-title field in onboarding or the employee profile. Backend job-title routes/columns are a separate cleanup decision (`backend-impact.md`, B12).
- Admin's own layout/pages are untouched; shared colours and shared components may change for it too (see "Admin and shared code").

## How to read the prototype

- `*-Spec.md` files in `stafy-design/` are **older than the JSX**. Team-Spec describes a card grid, Dashboard-Spec a donut + top-5 table, Settings-Spec 4 sections; the JSX has replaced all of these. **JSX wins**, specs are context only.
- Desktop and mobile are one codebase per page in the prototype (`useIsMobile`, breakpoint 768 px). Company pages use the same component with mobile branches; Personal has separate `PersonalDesktop.jsx` / `PersonalMobile.jsx`.
- Component names to know: `SURFACE` (the one card surface), `StatusDot` / `SoftTag` / `DeltaTag` (the three label kinds), `Empty`, `InfoTip`, `CoTabs`, `Segmented2`, `ModeSwitch`, `MonthPicker`, `Sheet`, `KpiCards`.

## Files

| File | Covers |
|---|---|
| [`design-system.md`](design-system.md) | Tokens, glass, motion, primitives, rules that cut across pages |
| [`shell.md`](shell.md) | Sidebar, mode switch, user menu, top bar, command palette, mobile nav, offline banner, PWA install, feedback |
| [`company-pages.md`](company-pages.md) | Acasă, Echipă (+ Invitații tab), Angajat, Rapoarte, Setări (+ Audit) |
| [`personal-workspace.md`](personal-workspace.md) | `/me` desktop + mobile, timer, rates, profile |
| [`auth-tour-seasonal.md`](auth-tour-seasonal.md) | Login/register/onboarding, guided tour, seasonal effects |
| [`backend-impact.md`](backend-impact.md) | Everything the design assumes that the backend does not do today |

## Code conventions for this work (decided)

- **Styling**: Tailwind + DaisyUI only. Design values live as tokens in `App.css`; the app's own tokens are registered in `@theme` so they become plain utilities with short names (`bg-surface`, `text-muted`, `border-line`), not `bg-[var(--color-…)]`. No per-component CSS, no inline styles, no raw hex. Old code is converted page by page as it is refactored.
- **Primitives** go in `src/components/ui/`; they coexist with the old components, which Admin keeps using until nothing needs them.
- **Frontend structure**: feature-owned code under `src/features/{feature}/` following `src/features/invitations/` (`components/`, `hooks/`, `pages/`, `queryKeys.ts`). **Backend**: function-based `Router → Service → Repository` with `errors.py` domain errors, following `stafy/activities` and `stafy/company_job_titles`.
- `stafy/company_job_titles` stays in the backend for now (UI stops using it).

## Proposed stages (confirmed order)

1. **Foundation (done)** — tokens in `App.css` (incl. `raised`), the `frosted` glass utility, motion rules, toast aligned to the prototype (desktop card, phone pill, action button), shared primitives in `src/components/ui/` (`Empty`, `StatusDot`, `SoftTag`, `DeltaTag`, `InfoTip`, `MonthPicker`, `Sheet`, `Tabs`, `Segmented`; list in `docs/ui-guidelines.md`). Manual test page: `/tests` (dev only). `MonthPicker` has no page swipe and no hover pill (swipe belongs to the Personal stage). No page changes beyond what the tokens restyle.
2. **Shell** — sidebar, mode switch, user menu, top bar, mobile nav, command palette.
3. **Company pages** — Acasă, Echipă + Invitații merge, Angajat, Rapoarte, Setări + Audit page.
4. **Personal** — desktop + mobile restyle, then timer (needs backend).
5. **Auth + onboarding + tour**.
6. **Seasonal + effects preference** (needs backend for admin-driven config; see `backend-impact.md`).

Backend items are scheduled with the stage that needs them, not as one block.

## Admin and shared code (decided)

Admin keeps its **layout and pages** as they are. It is allowed to inherit new colours (shared theme tokens) and restyled shared components (sidebar, header, toast, theme switch). What must not happen is a redesign of Admin's own screens. After each stage, look at `/admin/*` in both themes for contrast or local overrides that the new values break (it re-points `--color-ink-muted` locally).

## Open questions

1. Screenshots: current app v0.2.1 is in [`screenshots/app-v0.2.1/`](screenshots/README.md). Prototype screenshots not taken.
2. Which backend items are accepted vs dropped — see `backend-impact.md`, each has a "can defer" note.
3. Sidebar width is 228 / 72 px (`Shell.jsx`; `Sidebar-Spec.md`'s 240 is stale).

## Screenshots

- **Target design (prototype)**: `../../../stafy-design/screenshots/` — `NN-page/{desktop|mobil}-{intunecat|luminos}.png`, 19 pages (Admin ones, 13–19, are out of scope).
- **Current app v0.2.1**: [`screenshots/app-v0.2.1/`](screenshots/README.md).

| Page | Target |
|---|---|
| Login / register | `01-autentificare`, `02-inregistrare` |
| Acasă | `03-companie-acasa` |
| Echipă (+ Invitații tab) | `04-companie-echipa`, `06-companie-invitatii` |
| Angajat | `05-companie-angajat` |
| Rapoarte | `07-companie-rapoarte` |
| Setări | `08-companie-setari` |
| Personal | `09-personal-acasa`, `10-personal-istoric`, `11-personal-tarife`, `12-personal-profil-setari` |

### Visual facts confirmed from the screenshots

- Page title in the top bar is a **greeting** ("Bună ziua, Andrei") on Acasă and Personal Acasă; Echipă/other pages show the plain page name; the employee page shows breadcrumb "Echipă › Nume" with the month picker and `⋯` on the right. No subtitles.
- Sidebar top to bottom: logo + collapse, **Companie | Personal** switch, search field with `Ctrl K` badge, nav items (active = soft filled pill, not orange), then at the bottom "Feedback" and the user row (avatar, name, role, up/down chevron = menu). No theme toggle in the top bar.
- Cards are flat, hairline-bordered, dense; the active/hovered KPI card has an orange-tinted border. Numbers use tabular figures; orange is only accent (curve, today marker, CTA, heatmap).
- Acasă desktop: 2×2 KPI block on the left with **Necesită atenție** as a tall card on the right; then Ore pe zi, Evoluție + Programul echipei side by side, then the team table.
- Echipă: tabs `Angajați 4 | Invitații 7` with count badges, one toolbar card (search, role select, count), table with "Fără tarif" as a yellow SoftTag and a "Manager" SoftTag next to the name.
- Personal Acasă: orange warning-tinted "Azi n-ai pontat" banner, then timer card (activity picker, `00:00:00`, big round play button), then the balance card.
- Mobile Acasă: avatar top right, month picker as a centred block with round arrows, KPI cards 2×2, stacked panels, glass bottom nav with 4 items.
- Login/register: split screen, form column on the left (logo top-left, © line bottom-left), right half a light-tinted panel with two floating app cards and one caption line. Password field has a show/hide eye; register has a 4-segment strength bar and Terms/Privacy links (app already has `LegalAcceptanceScreen`). The "sau / Continuă cu Google" blocks are **not built**.
- Rapoarte: left panel = one card with Angajat picker (up/down step chevrons), "Opțiuni" toggle, "Bonus" (money field, +100/+250/+500, reason); the A4 preview is a light page in both themes.
- Setări (desktop): centred ~770 px column, tab strip Cont | Companie | Activități | Securitate (Personal: Cont | Securitate); no Abonament in the design (kept per decision). Phone Setări is a grouped-rows page with "Treci la Personal" at the top.
- Personal pages: every page has the "Azi: —" chip + orange "Pontaj nou" in the top bar; sidebar items Acasă · Tarife · Istoric · Setări (no Pontaj). Phone bottom nav has a centre "+" between Tarife and Istoric and the last item reads "Profil".
- Light theme is the same layout with white cards on `#F5F6F8`; active nav is a light-grey pill, orange stays accent only.
