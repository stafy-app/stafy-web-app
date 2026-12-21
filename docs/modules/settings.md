# Settings

Company-space settings page for owner/manager: personal account, theme, workspace switch and
session, company details, subscription, the company's activity list and account security. The
audit log has its own page (`audit.md`); on a phone it is reached from the Audit row of the Echipă group.

## Scope

**In scope:** editing the caller's first/last name (email read-only); theme (light / dark / system)
with preview tiles; "Treci la Personal" workspace switch; session row (email, app version, log
out); editing the company (name, city, address; read-only when the caller joined someone else's
company); subscription (owner/manager, see `subscription.md`); company activities (list with
usage, inline rename, add, delete when unused); password-reset email.

**Out of scope:** email editing; profile photo; per-activity colour picker (colour is derived from
the id); "Instalează aplicația" lives in the Aplicație row of Cont (see `pwa-install.md`);
job titles management (the Job titles
section is gone).

---

## Actors

| Actor | Interface | Role |
|---|---|---|
| Owner / manager | `/settings` | Edits own account, company, activities; resets password; manages the subscription |

---

## Data Objects

### Referenced (not owned)

- `User` (name, email, auth provider, role) and `Company` (name, city, address) — `stafy-backend` users domain.
- `Activity` + `usage_count` (`ActivityWithUsageOut`) — `stafy-backend` activities domain.
- Subscription — see `subscription.md`.

### Owned

None; the page reads and writes existing entities.

---

## Lifecycle

N/A — edits already-final entities with no state machine.

---

## Derived / Aggregated Data

- Activity colour: `getActivityColor(id)` (`src/utils/activityColor.ts`), stable per id.
- Usage line per activity: `usage_count` from the backend = distinct people with a time entry or
  a rate on the activity; `0` shows "Nefolosită", otherwise "N angajați".

---

## User Flows

1. **Edit account** — change first/last name, "Salvează" (enabled only when dirty and valid), toast; "Renunță" resets.
2. **Pick theme** — three preview tiles (Luminos / Întunecat / Sistem), applied immediately with the reveal animation.
3. **Edit company** — name/city/address, same save bar. Non-owners see disabled fields and no footer.
4. **Manage activities** — pencil renames in place (Enter/blur saves, Escape cancels); the add row at the bottom creates one; the trash button is disabled while `usage_count > 0`, otherwise deletes (audited). Duplicate names toast "Există deja o activitate cu acest nume."
5. **Reset password** — "Resetează parola" fires Firebase `sendPasswordResetEmail`; for a non-`email_password` provider the row explains the password is managed externally.
6. **Danger zones** — "Șterge datele companiei" (owner only, under Date companie; an `InfoTip` explains the company is emptied, not removed) and "Șterge contul" (under Securitate) are `DangerCard`s armed by typing `ȘTERGE`, backed by `hooks/useDataErasure.ts` (`DELETE /company/data`, `DELETE /account`; the account one signs out on success). An owner with active members gets `owner_has_team` on the account delete. See `stafy-backend/docs/modules/data-erasure.md`.
7. **Switch workspace / log out** — "Treci la Personal" goes to `/me` (the shell follows the route); "Deconectează-te" logs out.

---

## Information Architecture

`/settings` → `features/settings/pages/SettingsPage.tsx`: one scrolling column (max 820 px) with a
sticky `Tabs` strip (Cont, Companie, Abonament for owner/manager, Activități, Securitate). Tabs scroll to the section (`scrollIntoView`); an `IntersectionObserver`
updates the active tab while scrolling (locked 700 ms after a click). No section has its own URL.
Explanations live in `InfoTip` next to titles, not under fields. Platform-admin surfaces are
under `/admin/*` (`admin-dashboard.md`).

Below 768 px the page is `components/PhoneSettings` instead (also `/me/profile`): avatar header, the
workspace-switch card, then grouped rows (Companie, Echipă with Activități + Audit, Cont, Aspect as
a `Segmented`, Efecte, Abonament card for owner/manager, Aplicație, Securitate). Editable rows open
a `Sheet` with one field; Activități opens a tall sheet with `ActivitiesList`; the two erase rows open
a sheet that requires typing ȘTERGE; Deconectează-te and the version close the page.

---

## UI / Layout

- Cards: `SettingsCard` (title + `InfoTip`, airy body, optional footer bar), `SettingsRows`/`SettingsRow` (title, muted line, right-hand button), `DangerCard` (unused until the deferred danger zones), all in `features/settings/components/SettingsCard.tsx`.
- Fields: `Field` + `INPUT` (`features/settings/components/Field.tsx`).
- Components: `AccountSettings`, `CompanySettings`, `ActivitiesList`, `SecuritySettings`, `ThemeTiles`; the subscription card wraps `features/subscription/components/SubscriptionSection`.
- `/me/profile` renders `SettingsPage` with `personal` (`PersonalSettingsPage`): sections Cont and Securitate only, top-bar title Profil, the Spațiu row reads "Treci la Companie". Account deletion is not offered.
- Save confirmations are toasts; failures start with "Nu am putut …".

---

## Data Access

| Endpoint | Method | Notes |
|---|---|---|
| `/api/v1/users/me/settings/account` | PATCH | First/last name |
| `/api/v1/users/me/settings/company` | GET / PATCH | 403 `not_own_company` for non-owners |
| `/api/v1/activities` | GET | Items carry `usage_count` |
| `/api/v1/activities` | POST | 409 `activity_already_exists` |
| `/api/v1/activities/{id}` | PATCH | Rename, 409 on duplicate |
| `/api/v1/activities/{id}` | DELETE | 204; 409 `activity_in_use` when any entry or rate exists; audited `activity.deleted` |
| `/api/v1/profile` | GET | Role, `is_own_company`, `auth_provider` |

Rename invalidates activity-dependent views (team, dashboard, reports, employee); create/delete
invalidate the catalog and rate lists. Backend: `stafy-backend/docs/modules/settings.md`.

---

## Special Aspects

- Password reset is a Firebase client call, never a backend call, and never asks for a current password.
- Activity deletion is allowed only at zero usage, so a snapshot (`rate_applied`, time entries) never loses its activity.
- The deleted activity's tombstones (`DeletedTimeEntry`, `HourlyRateChange`) are removed with it.

---

## Deferred

| Item | Trigger |
|---|---|
| Working "Șterge compania" / "Șterge contul" (confirmation + backend cascade) | End of the redesign |
| Email editing | Firebase `updateEmail` + re-verification flow designed |
| Profile photo | A storage decision exists |
