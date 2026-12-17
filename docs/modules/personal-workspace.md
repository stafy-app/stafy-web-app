# Personal Workspace

Employee self time-tracking shell (`/me`, `/me/history`, `/me/rates`, `/me/profile`), plus manager self-tracking under the same routes via the sidebar's company/personal switcher. Sources: `src/features/personal-workspace/`, `src/pages/me/*` (rates, profile), `src/layouts/AppLayout.tsx`, `src/components/layout/Sidebar.tsx`.

## Scope

**In scope:** the personal pages (home, the new-entry dialog, history with edit/delete, own-rates view — add/edit/delete); employee access to those routes (same shell managers use for self-tracking); rates self-service/read-only split per `is_own_company` (own-company employees and the company's owner alike can add/edit/delete their own rates; employees and non-owner managers who joined a company via invitation see them read-only), bonus editor hidden in the personal shell; incoming-invitation accept/reject cards; responsive layouts (desktop table + mobile card variants, touch-size targets).

**Out of scope (this release):** an employee view of company data (team roster, reports, settings stay manager-only — employees redirect to `/me`); offline support (all reads/writes are online-only, same standing debt as the rest of the app); push/email notifications for invitations; a distinct employee mobile-web experience beyond responsive breakpoints (no native client exists for now).

---

## Actors

| Actor | Interface | Role |
|---|---|---|
| Employee | `stafy-web-app` (browser) | Tracks own hours, views own history/pay, self-services own rates (add/edit/delete) while in their own company, read-only once joined to a manager's company, accepts/rejects team invitations |
| Owner | `stafy-web-app` (browser, personal workspace mode) | Same four pages for self-tracking, same self-service rates (the owner's active company is their own, so `is_own_company` is `true`); company administration lives in the separate company shell |
| Manager (non-owner) | `stafy-web-app` (browser, personal workspace mode) | A second manager who joined the owner's company via invitation. Same four pages for self-tracking, but rates are read-only (`is_own_company` is `false` — the owner sets them); company administration lives in the separate company shell |
| Backend | FastAPI (`stafy-backend`) | Serves self-scoped reads plus role-gated writes; rejects cross-employee reads with 404 |

---

## Data Objects

### Referenced (not owned)

- `UserOut` — via `GET /api/v1/profile` (`useProfile()`): source of `role`, `onboarding_completed`, `is_own_company`, and identity for every gate below.
- `HourlyRateOut`, `TimeEntryOut`, `EmployeeMonthlyHistoryEntryOut`, `PayrollBonusOut`, `InvitationIncomingOut` — read through existing endpoints, same shapes the manager shell uses.
- `CompanyTopEmployeeOut` — never fetched by these pages (no roster here by design).

### Owned

None. Read/write aggregation views over backend-owned rows; no ORM/DB entity belongs to these pages.

---

## Lifecycle

N/A — no stateful entity behind these pages. Client-side UI state: form drafts (entry dialog inputs, rate edit), confirm-delete flags, invitation respond-in-flight flags, the history page's month, search and filter — none persisted or synced to the URL. Invitation accept flips server-side membership (company assignment) and invalidates `profile`/`my-hourly-rates` queries; reject only removes the card.

---

## Derived / Aggregated Data

- Home reads the self-readable `/users/{id}/time-entries|summary|hourly-rates|monthly-history` endpoints (company-scoped), not `GET /dashboard/me`.
- History charts derive from the monthly-history endpoint (bonus folded into pay, same convention as the manager shell).
- Invitation cards derive from `GET /invitations/me` (pending, addressed to the caller's email).

---

## User Flows

1. Employee logs in → `AppLayout` sees `role === 'employee'`: company routes redirect to `/me`. No onboarding step — `onboarding_completed` is already `true` from register (see `docs/modules/auth.md`). Sidebar shows the personal nav only, no workspace switcher, role label reads as the employee term.
2. Employee opens home → sees the month's balance (`BalanceHero`: gross with count-up, cumulative curve with projection, hours / days / average rate, change vs last month), a one-click "repeat last entry" banner when nothing is clocked today (`TodayBanner`, only for an activity that still has a rate), hours per day, hours per activity and the 8 latest entries — all derived client-side from `GET /users/{id}/time-entries`, `/hourly-rates` and the previous month's `/summary` for the caller's own id (`GET /dashboard/me` is no longer read by Acasă). On this page and every other page of both shells, any pending team invitations show as accept/reject cards, and — on this page and every other page of both shells, since `IncomingInvitations` is rendered once by `AppLayout` — any pending team invitations as accept/reject cards (accept refreshes profile + dashboard + rates so the new company shows immediately — this is also the moment `is_own_company` flips to `false` and rates self-service turns off).
3. Employee adds an entry through the new-entry dialog (`EntryDialog`, opened by `?entry=new` on any page via `EntryDialogHost` in `AppLayout`: the top-bar "Pontaj nou" button, the "+" of the phone bottom nav, the banner's "Modifică", the empty state): a highlighted summary card at the top (total gross in large type, duration and rate beside it, recomputed live; "tariful valabil la acea dată" instead of an amount when the day predates the current rate), then, on desktop, activity (select with colour dot), day ("Azi"/"Ieri" quick picks, not in the future), from/to ("+1h/+2h/+4h" quick picks) and the note on one row grid; on phones (`md:hidden` block, the sheet is `tall`) activity chips, day chips (Azi/Ieri/Altă zi), large start→end time tiles with full-width "+1h/+2h/+4h" chips and a collapsed "Adaugă o notă" (140). Both blocks edit the same state. It starts from the last entry's activity and hours. Save posts a time entry; overlaps and other errors surface as toasts. Without rates the dialog says so, with a "Setează tarifele" link only for `is_own_company`. `/me/attendance` redirects to `/me/history?entry=new`. The same dialog edits one's own entry (`entry` prop; activity fixed, PATCH start/stop/note).
4. Employee opens history (`HistoryPage`) → month picker in the top bar (a block with swipe-less arrows on phones), then the month's four figures (`MonthKpiCards`, from `GET /users/{id}/summary` + the month's entries), the 6/12-month trend (Brut/Ore; clicking a point opens that month, future months ignored) and the month's entries grouped by day with the day's total. The toolbar searches note/activity text and filters by activity (client-side; totals of the filtered rows show underneath). A row opens `EntryDetail`: facts, "Șterge" (confirm, then an undo toast through `POST /time-entries/{id}/restore`) and "Editează" (the same `EntryDialog`, PATCH start/stop/note on one's own entry). A manager's correction of someone else's entry shows "Corectat de".
5. Employee opens rates (`RatesPage`, data from the company-scoped `GET /users/{id}/hourly-rates`): table Activitate · Tarif actual · Valabil din · Anterior · Luna aceasta; a row opens a sheet with the rate history and, while `is_own_company`, the editor (`RateFields`: new value + "Se aplică de la", today or a past day, sent as `valid_from`) and "Șterge activitatea"; "Adaugă tarif" in the top bar creates an activity with its first rate. A rate from a past day re-prices every entry from that day on and drops logged rates that started later (the sheet warns); without a past day, saved entries keep their rate. A new entry takes the rate in force at its start (backend `_rate_at`). Once joined to a manager's company the page is read-only.
5a. Employee times work with `TimerBar` on Acasă (shown once a rate exists): `[activity ▾] … 00:00:00 [▶/■]`, the activity list shows the 3 most used first (a sheet with per-row play buttons on phones). The timer lives on the server (`/api/v1/timer`, one per user and company), so it survives reloads and devices (refetched on window focus). Switching activity keeps the start; ■ saves a normal entry for the elapsed time (same checks and rate as a manual one) and a toast offers "Anulează" (deletes the entry and resumes the timer from its original start, `started_at` on start) and "Editează" (opens `EntryDialog` for it, where the note is added). If the save is refused (overlap, longer than one entry may be) the timer freezes ("Oprit, nesalvat") until saved or discarded. While it runs: the desktop top-bar "Pontaj nou" becomes ■ time Oprește, the phone's centre "+" becomes ■ with the time under it, other phone pages show the time under the title (`HeaderTimer`, tap = back to the bar), and a pinned pill appears when the bar scrolls out of view; over 8 h a hint asks if it was forgotten.
6. Owner or manager switches the sidebar to personal mode (the switcher renders for `isCompanyManager(role)`, i.e. `owner` or `manager`) → same four pages. Rates follow the same `is_own_company` split as step 5: the owner (`company_id` equals `personal_company_id`) gets self-service; a non-owner manager who joined via invitation gets the read-only view. Bonus editor visible in company-shell contexts only.

---

## Information Architecture

Top bar of the personal shell (desktop): title, page action slot, the `TodayPill` ("Azi: Xh", hours clocked today, links to `/me/history`), and the "Pontaj nou" button once the entry dialog exists; the avatar button is phone-only. Phones do not show the pill; `TodayBanner` ("Azi n-ai pontat încă", repeat the last entry) has an X that hides it until the next day (`localStorage['stafy-today-closed']`). An entry whose rate a manager set by hand carries `ui/RateOverrideTag` ("Tarif modificat") in `EntryList`, `EntryDetail` and `RecentEntries`. The tables here (`RecentEntries`, `RatesPage`) use the shared `TH`/`TD` of `components/ui/rows.ts`. The Acasă title of both shells is `greeting(firstName)` (`src/utils/greeting.ts`): "Bună dimineața" before 12:00, "Bună ziua" until 18:00, "Bună seara" after.

Routes: `/me`, `/me/history`, `/me/rates`, `/me/profile` (+ the `/me/attendance` redirect, see flow 3; `src/routes/index.tsx`, under the authenticated app layout whose `validateSearch` accepts `entry=new`). Personal nav: Acasă · Tarife · Istoric · Setări (sidebar), Acasă · Tarife · "+" · Istoric · Profil (phone bottom nav). Below `md` the Sidebar is hidden and `BottomNav` takes over; owners/managers switch workspace there through `MobileWorkspaceSwitch` (Settings page → personal, `/me/profile` → company), alongside a logout button. Sidebar: employees always see the personal item list; owners and managers see the company/personal switcher and choose. The sidebar's role label reads as the employee term for `employee`, "Admin" for `admin`, and "Manager" for both `manager` and `owner` — there is no distinct owner label. No modals owned by these pages (deletes use inline confirm states, not dialogs).

---

## UI / Layout

Responsive-first: desktop keeps the existing table layouts (`hidden ... sm:table`); small screens get stacked card variants (`sm:hidden`) with larger touch targets (action buttons meet a minimum touch height, icon-only delete becomes a larger tap area). Page padding and section gaps step down one notch below the small breakpoint. Charts stack vertically on narrow screens instead of side-by-side. Invitation cards render above all other home content so a pending team decision is never missed below the fold.

Design tokens come from the app's shared theme file — see `docs/ui-guidelines.md`; no new tokens were introduced.

---

## Data Access

All reads are caller-scoped or self-or-employee guarded; all writes are role-gated:

```typescript
GET  /api/v1/dashboard/me                                   → own monthly dashboard
GET  /api/v1/profile                                        → role, onboarding_completed, is_own_company
GET  /api/v1/users/me/settings/hourly-rates                 → own configured rates
POST /api/v1/users/me/settings/activities                   → any company role (+ admin), own company only (get-or-create activity + rate)
PATCH /api/v1/users/me/settings/hourly-rates                → any company role (+ admin), own company only (update-only, 404 if missing)  (optional `valid_from` day: 422 `rate_valid_from_in_future`, 409 `rate_valid_from_before_current`)
DELETE /api/v1/users/me/settings/activities/{id}            → any company role (+ admin), own company only
GET  /api/v1/users/{id}/summary?year=&month=                → owner/manager + employee(self-only*)
GET  /api/v1/users/{id}/time-entries?year=&month=           → owner/manager + employee(self-only*)
GET  /api/v1/users/{id}/hourly-rates?year=&month=           → owner/manager + employee(self-only*)
GET  /api/v1/users/{id}/monthly-history?months=             → owner/manager + employee(self-only*)
GET  /api/v1/reports/{id}?year=&month=                      → owner/manager + employee(self-only*)
GET  /api/v1/invitations/me                                 → own pending invitations (any authenticated role)
POST /api/v1/invitations/{id}/accept                        → any non-admin caller; 409 `owner_has_team` if the caller owns a company with other active members
POST /api/v1/invitations/{id}/reject                        → any authenticated role
POST /api/v1/time-entries/                                  → any authenticated role (own entries; optional `note`, max 140)
PATCH /api/v1/time-entries/{id}                             → any company role: own entry (start/stop/note, audited, no edited mark), or a manager/owner's correction of anyone's start/stop (marks edited_by); another person's note → 403 `time_entry_note_forbidden`
DELETE /api/v1/time-entries/{id}                            → own entries (ownership-checked server-side)
PATCH /api/v1/users/me/settings/account                     → any company role (+ admin) (own names)
```

(`*`) The five `/{employee_id}` read routes accept `require_company_role(min="employee")` (so owner, manager, and employee alike) with an explicit self-only check for employee callers (`employee_id != current_user.id` → 404 `not_found`): the shared service guard alone would let employee X read employee Y in the same company, so the route adds the check before the service call. Managers keep whole-company reads. All write routes under `/{employee_id}` stay manager-only with the strict employee-only guard (never self).

The three self-service rates writes (`POST .../activities`, `PATCH .../hourly-rates`, `DELETE .../activities/{id}`) all 403 with `not_own_company` when `company_id != personal_company_id` — the same condition `is_own_company` on `UserOut` exposes to the client, so `MyRatesPage.tsx` hides the add/edit/delete affordances instead of letting the user hit a 403.

---

## Special Aspects

**Employees share the manager's personal pages rather than getting a parallel set.** The `/me/*` routes and their hooks are role-agnostic; role variations are small conditionals at the call site (the rates page hides its actions column and add form once `is_own_company` is `false`, the entry dialog only offers a rates link to `is_own_company`). This keeps one implementation with no fork to drift — the price is that every new affordance on these pages needs an explicit role decision, not a default-allow.

**The month figures and the trend are shared with the employee page.** `MonthKpiCards`, `MonthlyTrendCard` and `trendRows` live under `src/components/kpi/` and `src/utils/`, used by both the manager's employee page and the personal history; each caller supplies its own data hooks and navigation.

**The bonus shows only where the manager works.** The personal shell never edits a bonus (it has no bonus card; the granted bonus is part of the month's gross in the reports and the manager's views). On the backend, setting or clearing one's *own* bonus is accepted only from the owner; a non-owner manager targeting their own row gets a 404 `not_found`.

**Rates self-service is gated on `is_own_company`, not role.** `POST/PATCH/DELETE /users/me/settings/hourly-rates|activities` all accept any company role (`require_company_role(min="employee")`, which also admits a platform admin) and 403 only on `company_id != personal_company_id` — the backend's own condition for "nobody else (the company's owner) is managing this account's rates for them." The owner's active company is their own, so they always get self-service; a non-owner manager who joined the owner's company via invitation does not (same as a joined employee), even though they do get the workspace switcher and the personal shell for tracking their own hours — the switcher gates on role, rates self-service on `is_own_company`, two separate gates. An employee who hasn't been invited anywhere gets the same self-service capability as the owner. `MyRatesPage.tsx` mirrors this exactly (`isOwnCompany = profile.is_own_company`), not a `role === 'employee'` check — using role there would wrongly hide the add/edit/delete UI from a not-yet-invited employee even though the backend allows it.

**No offline support on these pages.** Same standing debt as the rest of the app: reads don't cache, writes don't queue. Invitation accept/reject and attendance submit need connectivity; failures surface as toasts, not queued retries.

---

## Deferred

| Item | Trigger |
|---|---|
| Push/email notification for new invitations | A notification subsystem exists in the product |
| Offline queue for attendance submit | `OfflineManager`-equivalent (or backend idempotency) lands for non-POST verbs |
| Employee avatar/photo upload | A storage story exists for user media |
| Paginated history (beyond 5-month window + month picker) | History grows large enough to need it |
| Distinct sidebar role label for the owner (currently shares "Manager" with non-owner managers) | Product decides an owner-specific label is wanted |
