# Team

Manager-only company page with two tabs, **Angajați** and **Invitații**. Routes `/team` (people) and
`/invitations` (invites) render the same component, `src/features/team/pages/TeamPage.tsx`; the tab is
the route, so the address, the back button and the sidebar highlight all follow it. Invitations have
their own doc: `docs/modules/invitations.md`.

## Scope

**In scope:** dense roster table for the whole company (owner, managers, employees) for the current
calendar month; client-side search on name/email and role filter; per-row rates summary and
"Fără tarif" tag; CSV export; entry point to the invite dialog; row click opens the employee
(`/team/$employeeId`, `docs/modules/employee-profile.md`).

**Out of scope:** a period switcher (always the current month); pagination; row-level mutating
actions (they live on the employee page).

---

## Actors

| Actor | Interface | Role |
|---|---|---|
| Manager / owner | `stafy-web-app` | Browses and filters the roster, exports CSV, opens an employee, invites people |

---

## Data Objects

### Referenced (not owned)

- `TeamMemberOut` (`stafy-backend/stafy/teams/schemas.py`) — one row: `user` (`UserOut`), `total_hours`,
  `delta_vs_previous_month`, `activities`, `estimated_gross`, `joined_at`, `rate_activities`.

### Owned

None. Read-only view; UI state is the search string, the role filter, the open invite dialog and the
selected invitation.

---

## Lifecycle

N/A — no stateful entity behind this tab.

---

## Derived / Aggregated Data

All figures come from the backend per member for the current month (hours, gross including any bonus,
delta vs last month). The client derives only the tab counts and the filtered list. A member with
`rate_activities.length === 0` has no hourly rate yet and cannot clock time: the row shows a warning
"Fără tarif" tag instead of the rates list.

---

## User Flows

1. Open `/team`: tabs, toolbar and table. Typing in the search box filters by name/email; the role
   select filters by `owner | manager | employee`; "Resetează" clears both.
2. Click or press Enter on a row: opens `/team/$employeeId`.
3. CSV icon in the top bar: downloads the whole (unfiltered) roster.
4. "Invită angajat" (top bar; a `+` icon on phones): opens the invite dialog, see invitations doc.
5. Switching tab navigates between `/team` and `/invitations` and clears the filters but keeps the search.

---

## Information Architecture

Sidebar item **Echipă** is active on both routes (`/invitations` has no nav item of its own). Top bar:
title "Echipă", actions on the right.

---

## UI / Layout

One card (`rounded-2xl border border-line-soft bg-surface`) under the `Tabs`: `TeamToolbar` (search,
filter select, reset link, result count) then the table.

- Desktop table columns: Angajat (avatar, name, "Manager"/"Owner"/"Inactiv" `SoftTag`, email), Tarife
  (activity names or "Fără tarif"), În firmă din, Ore · {month}, De plată (brut), chevron on hover.
- Table cells use the shared `TH`/`TD` from `components/ui/rows.ts` (rules in `docs/ui-guidelines.md` Tables); rows are `row-hover` and open on Enter.
- Phone: list rows (avatar, name + tags, email, gross + hours · month, chevron). Both are in the DOM and
  switched with `md:` classes.
- Components: `features/team/components/{TeamToolbar,MembersTable}.tsx`, `components/ui/Avatar.tsx`.

---

## Data Access

- `GET /api/v1/teams/members?year=&month=` via `useTeamMembers` (`features/team/hooks/useTeamMembers.ts`,
  also used by Reports' employee picker). Query keys in `features/team/queryKeys.ts`.
- Loading, error and "refetch failed with cached data" use `QueryFeedback`; the empty state uses `Empty`
  and distinguishes "no one on the team" from "nothing matches the filters".

---

## Special Aspects

- **Role labels**: `features/team/roles.ts`. The owner is `role === 'owner'`, not `'manager'`; the
  "Manager" tag is for a second manager, "Owner" for the owner.
- **Top bar action is memoised** (`useMemo`): `useTopBar` runs on every render and the provider bails out
  only on reference-equal `action`, so a fresh node each render would loop.
- **CSV** (`features/team/exportTeamCsv.ts`): UTF-8 BOM, every field quoted; columns name, email, role,
  joined, status, hours, delta, gross (RON), rates, activities.

---

## Deferred

- Period switcher; per-row actions; server-side search.
