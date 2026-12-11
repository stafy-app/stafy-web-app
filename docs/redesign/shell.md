# Shell and navigation

Prototype source: `Shell.jsx`, `index.html` (routing/state). Current: `src/layouts/AppLayout.tsx`, `src/components/layout/{Sidebar,Topbar,BottomNav,MobileWorkspaceSwitch,ThemeToggle}.tsx`, `src/context/TopBarContext.ts`.

## Three modes, one shell

`mode` = company | personal | admin (derived from the page id). Admin mode is **out of scope**: keep `AdminLayout`/`AdminSidebar` as they are, including the "Admin" entry for the platform admin.

| Mode | Desktop nav (sidebar) | Phone nav |
|---|---|---|
| Company | Acasă · Echipă · Rapoarte · Audit · Setări | Glass bottom bar, no "+" |
| Personal | Acasă · Tarife · Istoric · Setări | Glass bottom bar: Acasă · Tarife · centre "+" (new entry) · Istoric · **Profil** (label differs from desktop "Setări") |

Deltas vs the app today:
- **Invitații is no longer a sidebar item**: it is the "Invitații" tab inside Echipă (`CoTabs`). `/invitations` route needs to survive (redirect or tab deep-link) because the palette, the "Necesită atenție" list and emails link to it.
- **Audit becomes its own sidebar page on desktop** (virtual page over settings in the prototype); on phone it stays a Settings section. Today Audit is a Settings section on both.
- Personal nav: **no Pontaj page** (today's `/me/attendance` form). The prototype route `me-attendance` just renders Istoric; new entries come from the dialog/sheet. Settings entry replaces `/me/profile`.

## Sidebar (desktop ≥ 768 px)

228 px / 72 px collapsed (`stafy.sidebar.collapsed`), translucent look, sliding active pill (measured from `offsetTop`), nav items with optional badges (dot when collapsed), search trigger that looks like a field and opens the command palette, `ModeSwitch` (thin segmented Companie | Personal with sliding pill; shown only to owner/manager, as `isCompanyManager` does today), feedback link, user menu at the bottom. `Sidebar-Spec.md` has the pill/collapse mechanics; JSX has the newer search + mode switch + feedback.

## User menu (bottom of sidebar)

Click name/avatar → glass menu: Setări (mode-dependent target), Treci la Companie / Spațiul personal, Tur ghidat, Admin (platform admin only), theme (Luminos / Întunecat / Sistem), Efecte switch (only while effects are on screen), Deconectează-te. Replaces the current footer avatar + separate theme toggle in `Topbar`.

## Top bar

Title rules seen in the screenshots: Acasă (Company and Personal) shows a **greeting** "Bună ziua, {prenume}"; other pages show the plain page name; the employee page shows the breadcrumb. Right side per page: Acasă (Company) month picker + "Invită angajat"; Echipă download icon + "Invită angajat"; Rapoarte month picker + "Descarcă PDF"; employee page month picker + `⋯`; every **Personal** page shows the **"Azi: {hours or —}" chip** (today's hours; click opens Istoric) + "Pontaj nou" button, Tarife also "Adaugă tarif".

Title + subtitle + optional breadcrumb + action slot, translucent blur (`min-height` 72 desktop, 64 phone). Pages can also push controls into it (month picker, "Invită" button) via a slot; current `TopBarContext` already covers title/subtitle/breadcrumb/action. The Topbar loses the theme toggle (moved to the user menu) — **Admin's `AdminSidebar` keeps its own `ThemeToggleButton`**.

## Command palette (Ctrl/⌘ K) — new

Dialog with one field; groups: **Pagini** (all nav pages + Invitații), **Acțiuni** (Invită un angajat, Descarcă un raport PDF, Pontaj nou `N`, Cronometru Start/Stop, Treci la Personal/Companie, Schimbă tema, Instalează aplicația), **Ajutor** (tur ghidat), **Echipă** (people search → employee page; company mode only). ↑↓ Enter Esc. Actions are decoupled via window events in the prototype (`stafy-invite-open`, `stafy-add-entry`, `stafy-open-install`); in the app use route search params or a small store instead of window events.

Data needs: the roster (`useTeamMembers`) is already client-side; no backend.

## Phone shell

- **Company header** (`CompanyMobileHeader`) and **Personal header** (`PersonalMobileHeader`): compact, not sticky, title left + avatar right; detail pages show "‹ Înapoi". Personal home shows greeting + month; a running timer shows as `HeaderTimer` under page titles.
- **Glass bottom nav** (`GlassBottomNav`): iOS-style glass, hides on scroll/keyboard (`hidden`), centre "+" with a "nudge" attention animation (Personal), flat variant for Company.
- `MobileWorkspaceSwitch` (current) is replaced by the user menu / profile entry.
- Phone-only month swipe (see `design-system.md`).

## Offline banner

`OfflineBanner`: appears when the device goes offline and stays while offline ("nothing is saved"), brief "Conexiune restabilită" on return. Phone: above bottom nav; desktop: bottom centre. UI only — the app has no offline writes; this banner only warns. Implement with `navigator.onLine` + `online/offline` events.

## PWA install

`InstallSheet`: device-specific steps (Chrome/Edge/Android uses `beforeinstallprompt`; iPhone/Safari shows steps), animated hero. The prototype says the real app still needs a web manifest + service worker. **Decision needed**: ship only the sheet + manifest (installable, no offline), or also a service worker. Recommend manifest + icons only; no service worker until offline is a real feature.

## Feedback

`FeedbackSheet` ("Feedback" link above the account row): free text + kind, auto-attaches page + app version (removable). **Needs a backend endpoint** (see `backend-impact.md`).

## Behaviour carried over from the prototype index

- Theme: `light | dark | system`, circular reveal from the click point — **already implemented** in `src/lib/theme.ts` (650 ms vs prototype 720 ms; keep the app's). Prototype default is `dark`; app default is `system`.
- Persisting the last page in `localStorage`: not needed, real routes.
- `navigate`/`stafy-*` window events: replace with router navigation.
