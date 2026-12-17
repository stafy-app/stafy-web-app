# Dashboard (Acasă, company)

Manager landing page: the selected month of the whole company at a glance. Route `/`,
`src/features/dashboard/pages/DashboardPage.tsx`. First screen a manager sees after login. Copy is
Romanian per the product convention; this doc describes it in English.

## Scope

**In scope:** month selector in the top bar (desktop) or a full-width bar on the page (phone) plus an
"invite employee" action (opens the invite dialog, then a toast with a link to the invitations
tab); four key figures; an attention list; hours per day by activity (week or month); company
evolution over 6 or 12 months; a weekday x hour heatmap; the whole team as a table (rows on phone).

**Out of scope:** any write other than sending an invitation; ranges other than a calendar month;
export/print (belongs to Rapoarte); polling (data refetches on month change and after mutations).

---

## Actors

| Actor | Interface | Role |
|---|---|---|
| Manager / owner | `stafy-web-app` | Reads the company month, jumps to an employee, to the invitations tab, or invites someone |

---

## Data Objects

### Referenced (not owned)

- `CompanyDashboardOut` (totals, employee count), `CompanyBreakdownOut` (days, heatmap, members),
  `CompanyEvolutionOut`: see `stafy-backend/docs/api-reference.md` section 4.
- `TeamMemberOut` (roster with hours, estimated gross, `rate_activities`), `InvitationOut`.

### Owned

None: read-only aggregation, nothing persisted.

---

## Lifecycle

N/A: no stateful entity. Client state only: selected month, chart modes (week/month, brut/ore,
6/12 months), hovered bar, legend focus, invite dialog open.

---

## Derived / Aggregated Data

All computed by the backend from the month's time entries (days and the heatmap in the company's
timezone; an entry belongs to the day it starts, the heatmap splits it across the clock hours it
overlaps). Gross comes from each entry's `rate_applied`; totals and the team table include bonuses,
the per-day series and the average rate do not.

- **Projection** ("estimated at month end", current month only): gross so far / days elapsed x days
  in the month, drawn as a dashed line.
- **Needs attention:** active members with no rate, plus pending invitations.
- **Heatmap hours:** 07-21 by default, widened when entries fall outside it.

---

## User Flows

1. Open `/`: current month. Step months with the picker; the top bar greets the manager by first name.
2. Hover or touch a bar, point or heatmap cell for a detail card; hover a legend item to isolate that activity.
3. Click an evolution point: the whole page jumps to that month.
4. Click an attention row: the employee page (no rate) or the invitations tab (pending invitation).
5. Click a team row: the employee page. "Toată echipa" opens `/team`.
6. "Invită angajat": dialog, then a toast with a "Vezi" action to the invitations tab.

---

## Information Architecture

Route `/` (`dashboardRoute` in `src/routes/index.tsx`), first Sidebar item and first BottomNav item.
No breadcrumb. The page owns no modal except the shared `InviteDialog`.

---

## UI / Layout

One column, `max-width` 1280. Top row: the four key figures in a 2x2 grid beside the attention card
(stacked on narrow screens). Then hours per day, then evolution next to the heatmap, then the team.

- **Pay line:** the cumulative curve in `CumulativeChart` is revealed with the `reveal-x` clip-path utility, not `draw` (a dash-based reveal breaks under `vector-effect: non-scaling-stroke`).
- **Key figures** reuse the shared cards in `src/components/kpi/KpiParts.tsx` (also used by the
  employee page): pay (cumulative curve plus projection), hours (per-day bars), average rate
  (activity mix and per-activity rate). The fourth card, people, is local: overlapping avatars with
  a green ring for those who clocked this month.
- **Hours per day:** stacked bars by activity, `Segmented` week/month with week arrows, gridlines,
  hover detail card, legend with hours and share.
- **Evolution:** SVG line with area fill, `Segmented` gross/hours and 6/12 months, detail card with
  the change vs the previous month.
- **Heatmap:** primary-tinted cells scaled to the busiest cell, busiest weekday and peak hour below.
- **Team:** table on desktop (activity mix bar, hours, average rate, gross; shared `TH`/`TD` from `components/ui/rows.ts`), list rows on phone.
- Cards: `rounded-2xl border border-line-soft bg-surface`; chart details float in `ChartTip`.

---

## Data Access

Keys in `src/features/dashboard/queryKeys.ts`, all under the `company-dashboard` prefix so one
invalidation covers them (time entries, rates, bonuses, activities, status changes invalidate it).

- `GET /api/v1/dashboard/company?year=&month=` (`useCompanyDashboard`): totals and employee count.
- `GET /api/v1/dashboard/company/breakdown?year=&month=` (`useCompanyBreakdown`): per-day totals by
  activity, 7x24 heatmap, per-member hours by activity.
- `GET /api/v1/dashboard/company/evolution?year=&month=&months=` (`useCompanyEvolution`): hours and
  gross per month ending at the selected month.
- `GET /api/v1/teams/members?year=&month=` (`useTeamMembers`) and `GET /api/v1/invitations`
  (`useInvitations`): roster, attention list, team table.

---

## Special Aspects

- Cards, formatters and month helpers shared with other pages live in `components/kpi/`,
  `utils/format.ts` and `utils/period.ts`; do not copy them into the feature.
- The top bar action is memoised (`useTopBar` requirement) and depends on the selected month.
- Chart hover is pointer based and also works by touch; there is no keyboard path to the detail
  cards (the values are also in each chart's accessible label).

---

## Deferred

- Bar-level scrub on the small key-figure cards (prototype has it; here the cards are static).
- Per-employee drill-down from a chart segment.
- Guided tour anchors on the page (tour is a later stage).
