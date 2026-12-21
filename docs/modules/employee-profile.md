# Employee Profile

Detail page of one person in the company, route `/team/$employeeId`
(`src/features/employee-profile/pages/EmployeePage.tsx`). Reached by clicking a row on the Team page
or a row on the dashboard; never linked from the sidebar. Backend side: `stafy-backend/docs/modules/employee-profile.md`.

## Scope

**In scope:** identity line (avatar, name, Manager/Owner tag, "Suspendat" state, email, "în firmă din");
"no rates" banner; four KPI cards for the selected month; tabs **Pontaje**, **Tarife**, **Istoric**;
a page-level month picker and a "⋯" menu in the top bar.

**Out of scope:** editing name/email (Firebase-owned); job-title editing (the column stays on the
roster, the page does not edit it); bonus editing (Reports owns it); a "Notă" column on entries (no
note field exists); URL-persisted tab or month (local state).

---

## Actors

| Actor | Interface | Role |
|---|---|---|
| Manager / owner | `stafy-web-app` | Reads the person's month, corrects or deletes entries, sets rates, suspends, removes (owner only) |

---

## Data Objects

### Referenced (not owned)

- `TeamMemberOut` (`GET /users/{id}/summary`) — user, month hours, delta, gross, `joined_at`, `rate_activities`.
- `TimeEntryOut` (`GET /users/{id}/time-entries`) — Pontaje rows and every KPI figure.
- `EmployeeActivityRateOut` (`GET /users/{id}/hourly-rates`) — Tarife rows incl. `valid_since`, `previous_rate`.
- `EmployeeMonthlyHistoryEntryOut` (`GET /users/{id}/monthly-history?months=12`) — Istoric, incl. `days_worked`.

### Owned

None; no entity belongs to this page.

---

## Lifecycle

N/A — no stateful entity. UI state only: selected month, active tab, open dialogs.

---

## Derived / Aggregated Data

- **KPI cards** are computed in the browser from the month's entries: cumulative gross curve with a
  dotted projection (current month only), hours per day, worked days vs weekdays elapsed, average
  rate with the per-activity mix. "De plată" and "Ore" totals come from the summary (the gross
  includes the month's bonus).
- **Pontaje chart** stacks hours per day by activity; the legend shows hours and share per activity.
- **Istoric** sorts the 12-month window and slices the last 6 or 12; average rate is gross / hours.

---

## User Flows

1. Open a person → summary, entries and rates load for the current month; the month picker in the top bar moves all three.
2. Click a KPI card → jumps to Pontaje or Tarife.
3. Pontaje: a row (click or Enter) or its pencil opens the correction dialog (PATCH day, interval and, optionally, that entry's rate); trash deletes at once and the
   toast offers "Înapoi" (`POST /time-entries/{id}/restore`). Table columns: Data, Activitate, Interval, Durată, Tarif, Sumă, Notă (takes the free width, truncated), actions (`hover-reveal`); the date shows "Modificat de {name}" when another person corrected the entry.
4. Tarife: "Schimbă"/"Setează" opens the rate dialog; the rate dialog (`RateFields`) takes a start day (default today, never later; also "Azi" / "1 {lună}" shortcuts) and lists earlier rates below (`RateHistory`, from `previous_rates`); a past day re-prices every entry of that activity from that day on, otherwise past
   entries keep theirs. A manager viewing their own page goes through the self-service endpoint.
5. Istoric: click a month → Pontaje for that month.
6. "⋯": Tarife, CSV export, Suspendă temporar (toast with "Înapoi" = reactivate), Scoate din echipă
   (owner only, inline confirmation, returns to `/team`). Suspend and remove are hidden on yourself;
   suspend is also hidden on managers.

---

## Information Architecture

Top bar: breadcrumb "Echipă › Name" (the last crumb is the heading, `crumbHeading`), month picker,
"⋯". Body: identity, banner, KPIs, tabs. On phones the month picker moves into the page.

---

## UI / Layout

`features/employee-profile/components/`: `KpiCards`, `Panel`, `EntriesTab` (+ `EditEntryDialog`: a manager corrects day and interval, and may set the rate of that one entry (`rate_applied`); the total in `ui/EntryTotal` shows the change against the old amount; an entry with a hand-set rate is `rate_overridden` and carries `ui/RateOverrideTag` in every list),
`RatesTab` (+ rate `Sheet`), `HistoryTab`, `EmployeeMenu`. Charts use Recharts; activity colours come
from `getActivityColor(activityId)`. Tables on desktop, list rows on phones.

---

## Data Access

Hooks in `src/features/time-tracking/hooks/` (shared with the personal workspace): `useEmployeeSummary`, `useEmployeeTimeEntries`, `useEmployeeRates`
(`useSetEmployeeRate`, `useActivateOwnRateInEmployeeView`), `useEmployeeMonthlyHistory`,
`useMyTime` (`useUpdateTimeEntry`,
`useDeleteTimeEntry` with restore). `features/employee-profile/hooks/useEmployeeActions` (suspend/reactivate/remove). Query keys: `features/employee-profile/queryKeys.ts`.
---

## Special Aspects

- The top-bar `action` node is memoised; a fresh element per render loops the top bar.
- Deleting is immediate with undo, not a confirmation step; restore can fail with `time_entry_overlap`.
- `/me` still uses the older `components/employee/tabs/*` pieces (`HistoryTab`, `useAttendanceMonth`,
  `AttendancePeriodHeader`, `AttendanceEntriesTable`).

---

## Deferred

Per-day highlight of today and gridlines in the chart; a note field on entries; chosen "valid from" date for rates.
