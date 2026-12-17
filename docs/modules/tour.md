# Guided tour

Two short spotlight tours (`company`, `personal`) built on React Joyride v3, in `src/features/tour/`. Each user sees each tour once, automatically; it can be replayed from the user menu ("Tur ghidat").

## Scope

**In scope:** the company tour (manager/owner), the personal tour (employee; a manager replays it from the personal shell), automatic first start, replay, the "seen" flag, the one real gate step (add an activity).

**Out of scope (this release):** the prototype's sample employee "Ana" and the rates gate (they need data that does not exist in the database), preview hashes (`#tur-companie`), a tour entry in the command palette (comes with the palette stage).

---

## Actors

| Actor | Interface | Role |
|---|---|---|
| Owner / manager | Company shell `/` | `company` tour automatically on the first visit to `/` after onboarding |
| Employee | Personal shell `/me` | `personal` tour automatically on the first visit to `/me` |
| Any of them | User menu → "Tur ghidat" (desktop); the "Ajutor" row at the end of Setări / Profil (phones) | Replays the tour of the shell they are in |
| Platform admin | Same menu | Replay only; never started automatically |

---

## Data Objects

### Referenced (not owned)

`UserOut.company_tour_seen_at` / `personal_tour_seen_at` (`GET /profile`): `null` = not seen. Written by `POST /users/me/tours/{kind}/seen` (backend `docs/modules/subscriptions.md` exempt list, `docs/modules/auth.md` routes). Activities list (`useActivities`) for the gate.

### Owned

Client-only `tourStore.ts`: `request` (which tour is running) and `resumeAt` (step to continue from after the gate pause).

---

## Lifecycle

`TourGate` (mounted in `AppLayout`) latches the automatic kind into the store; the lazy `TourHost` navigates to the shell's home, waits 600 ms, builds the steps from the DOM and runs them. `tour:end` (finished or skipped, including the X) writes the flag into the cached profile at once and posts it; then `endTour()`.

---

## Derived / Aggregated Data

Steps are built at start (`steps.ts`, `buildSteps`): a step whose element is missing or hidden (sidebar on phones, a page the user is not on) becomes a centred card instead of being skipped.

---

## User Flows

1. First visit: tour starts, Next/Back, close or "Sari peste tur" ends it and marks it seen.
2. Activities step (company): while the company has no activity the primary button is "Adaugă o activitate" (stops the tour, opens Setări, shows a floating "Continuă turul" pill that resumes at the next step) next to "Mai târziu" (just advances). With at least one activity, or when the list fails to load, it is a normal "Mai departe".

---

## Information Architecture

`TourGate` → `TourHost` (lazy chunk with `react-joyride`) → `TourTooltip`. Targets: `data-tour="workspace" | "month" | "new-entry" | "balance"` and the nav links' `data-nav-to` (sidebar and bottom nav; the bottom nav's centre "+" carries `data-tour="new-entry"`). Steps inside a fixed ancestor (bottom nav) get `isFixed`; on phones the sidebar-only step (Companie/Personal) is a centred card.

---

## UI / Layout

The tooltip is `TourTooltip`: a solid `bg-surface` card (no glass) from the app's tokens, not Joyride's default (inline hex). Overlay uses `--color-scrim-tour`. Esc and overlay clicks do nothing; only the X, "Sari peste tur" and the last step end the tour.

---

## Data Access

`useMarkTourSeen` (`features/tour/hooks`) → `POST /users/me/tours/{kind}/seen`; profile cache updated optimistically.

---

## Special Aspects

The activities gate can never trap the user: it only blocks when the activities query succeeded and is empty, "Mai târziu" always advances, and the plan being read-only (adding returns 403) does not matter for that reason. Marking seen on skip is deliberate. Existing pilot users were not backfilled, so each sees the tours once.

---

## Deferred

| Item | Trigger |
|---|---|
| Tour entry in the command palette | Command palette stage |
| Sample employee and rates step | A way to show sample data without writing it |
