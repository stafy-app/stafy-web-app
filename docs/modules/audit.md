# Audit

Company audit log page (`/audit`, sidebar item between Rapoarte and Setări; on a phone a row in Setări).

## Scope

**In scope:** listing sensitive company actions (rates, bonuses, entry corrections/deletions/restores, invitations, suspend/reactivate, company and activity changes), newest first; search by person or details with highlighted matches; action filter; from/to dates; count; "Resetează".

**Out of scope:** person picker (the search box covers it); platform-admin cross-company view (that is `/admin/audit`, `features/admin/components/AdminAuditSection.tsx`); backend text search.

---

## Actors

| Actor | Interface | Role |
|---|---|---|
| Owner / manager | `/audit` | Read-only review of their company's actions |

---

## Data Objects

### Referenced (not owned)

`AuditLogOut` / `AuditLogsListOut` from `stafy-backend/docs/modules/audit-logs.md`.

### Owned

None.

---

## Lifecycle

N/A — read-only.

---

## Derived / Aggregated Data

- Action label and details line: `ACTION_LABELS` / `formatAuditDetail` (`src/features/audit/auditLogFormat.ts`).
- Search: accent- and case-insensitive (`features/audit/fold.ts`) over actor, target, action label and details of the loaded rows only; `Highlight` marks the first match.

---

## User Flows

1. Open the page: first 50 rows; "Încarcă mai multe" grows the limit by 50.
2. Type in the search box: the page loads up to 200 rows and filters them in the browser; a note says the search covers the latest 200 actions when more exist (narrow the date range for older ones).
3. Pick an action or dates: re-fetches from the server.
4. "Resetează" clears every filter.

---

## Information Architecture

`features/audit/pages/AuditPage.tsx`, toolbar via the shared `components/ui/ListToolbar` (also used by Echipă). Desktop: table (Dată, Acțiune, Cine, Pentru cine, Detalii); phone: list rows (action + date, "who → for whom", details).

---

## UI / Layout

The desktop table uses the shared `TH`/`TD` from `components/ui/rows.ts` (`docs/ui-guidelines.md` Tables).

One card: toolbar on top (search, action select, two date inputs, count), then the table or list. Empty state names the search text when there is one.

---

## Data Access

| Endpoint | Method | Notes |
|---|---|---|
| `/api/v1/audit-logs?limit=&offset=&action=&date_from=&date_to=` | GET | Manager scoped to own company; hook `useAuditLogs` |

---

## Special Aspects

Dates are sent as ISO timestamps for local start/end of day. Backend search does not exist by design.

---

## Deferred

| Item | Trigger |
|---|---|
| Person filter (picker) | Search proves insufficient |
