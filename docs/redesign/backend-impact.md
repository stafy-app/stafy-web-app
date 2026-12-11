# Backend impact

What the design assumes that `stafy-backend` does not do today. Checked against the models (`companies`, `users`, `activities`, `hourly_rates`, `time_entries`, `payroll_bonuses`, `team_invitations`, `team_memberships`, `email_logs`, `audit_logs`, `company_plan_events`, `announcements`, `announcement_reads`) and routers (`teams`, `users`, `time_entries`, `reports`, `invitations`, `activities`, `audit_logs`, `dashboard`, `settings`). Existing routes of note: suspend / reactivate / remove-from-company / job-title per employee, `monthly-history?months=N` per employee, `dashboard/me`, company `dashboard`.

Each item says what it unblocks and whether it can wait. `rate_applied` semantics and role enforcement are not changed by any item; items B1, B2, B4 touch them and need the standing review (no delegation).

| # | Need | Used by | Detail | Can defer? |
|---|---|---|---|---|
| B1 | **Server-side timer** | Personal timer bar, header timer, palette action | One active timer per user: `activity_id`, `started_at`, `stopped_at?`. Endpoints: start, switch activity, stop-and-save (creates the `time_entry`, stamps rate from the activity's current rate, returns the entry), discard, get current. Stop while a stopped-unsaved timer exists must be defined (design: it stays frozen until saved or discarded). Audit entries as for manual creation. | No, if the timer ships. Whole feature waits otherwise. |
| B2 | **Company daily / hourly aggregates** | Acasă: cumulative curve + projection, hours per day by activity, weekday × hour heatmap, company 6/12-month evolution | Today: totals, per-activity distribution, top employees, per-employee monthly history. Add one company-wide read: per-day totals (hours, gross, by activity) for a month, the heatmap matrix (weekday × hour hours), and N-month evolution for the company. One endpoint per shape, not N calls per employee. | Partly: can ship Acasă with the existing data and add charts per endpoint. |
| B3 | **Per-user UI flags** | Guided tour "seen", possibly effects opt-out | A small per-user JSON or two columns (`tour_company_seen_at`, `tour_personal_seen_at`) on `users`. Read via `GET /profile`, write via one PATCH. | Yes: tour can start with `localStorage` and migrate. |
| B4 | **Effective-dated rates** | Personal › Tarife ("Valabil din", "Tarife anterioare", footnote "alegi de când se aplică"), Employee › Tarife history | `hourly_rates` holds one current row per (user, activity). The design lets the user **choose the date a rate starts applying** and lists previous rates. Needs a rate-history table (`from`, `rate`, set by) and a rule for entries on/after `from` (rate resolved at entry time → `rate_applied`; past entries are never rewritten; a future-dated rate must not change today's entries). Touches `rate_applied` semantics: standing review, no delegation. | Yes: ship current rate only, hide "Valabil din"/"anterioare". |
| B5 | **Feedback** | Sidebar "Feedback" sheet | `POST /feedback` (text, kind, page, app version, optional email copy). Store in a table and/or email the operator (Resend already used). Rate-limit. | Yes; hide the link until it exists. |
| B6 | **Account / company deletion** | Settings › "Șterge compania", Profil › "Șterge contul" (type `ȘTERGE`) | `users.deleted_at` exists; no company delete route seen. Define semantics: owner with other active members (cf. `owner_has_team`), what happens to time entries and reports (payroll data retention), Firebase account (backend never deletes Firebase accounts — documented trap). Also a legal item (GDPR erasure vs record keeping): check `LEGAL_AUDIT.md`. | Yes, but the design shows the buttons: keep them disabled/hidden until decided. |
| B7 | **Activity deletion rule** | Settings › Activități: "delete only if unused", usage counts | `DELETE /activities/{id}` and `DELETE /users/me/settings/activities/{id}` exist; confirm they refuse used activities (or soft-delete) and expose a per-activity usage count (entries, rates). | Verify first. |
| B8 | **Invitation fields** | Invitation details panel | List item needs `sent_by` (name), `resent_at`, `answered_at`, expiry; confirm what `GET /invitations` returns. | Verify first. |
| B9 | **Roster fields for "Necesită atenție"** | Acasă attention list | Per member: has-any-rate flag (rate count) + invitations pending with age. Check `GET /teams/members` response before adding. | Verify first. |
| B10 | **Audit filters** | Audit page: search by person/details, action, date range | `GET /audit-logs` already filters by action and date range; adds free-text `q` over actor/target/details. | Yes (client-side filter over the loaded page is acceptable at current volumes). |
| B12 | **Job titles removal** | Onboarding, employee profile, Settings | Design drops job titles. Today onboarding requires a job title and `/company-job-titles` + `users/{id}/job-title` exist. Make the field optional first (no client sends it), remove the UI, then decide whether to drop routes/columns (data migration). | Optional step first. |
| B11 | **Season config** | Seasonal effects | **None recommended** (static config in the web-app, see `auth-tour-seasonal.md`). Only if admin authoring is wanted later: `GET /season`, admin write, `allow_opt_out`. | n/a |

Not needed (checked): command palette (client-side over roster), offline banner (`navigator.onLine`), PWA install sheet (manifest only), month picker/swipe, glass, all chart interactions, CSV exports (already client-side).

## Contract hygiene for any new route

Per the workspace rules: every `responses={...}` attaches `ErrorOut` / `ValidationErrorOut`; regenerate the client with `just gen-api`; write the web-app consumer in the same stage; update `stafy-backend/docs/modules/*` alongside the code.

## Out of scope here

`stafy-mobile` (no active client), the admin console routes (`/admin/*` backend routes stay as they are, including infra, companies, announcements).
