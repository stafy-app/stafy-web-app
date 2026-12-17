# Invitations

Manager-only list of invitations sent from the company, shown as the **Invitații** tab of the Team page
(`/invitations`, `src/features/team/pages/TeamPage.tsx`). Invitations are managed from there: send,
inspect, resend, cancel (with undo). Backend design: `stafy-backend/docs/modules/invitations.md`.
Employee-side incoming invitations (accept/reject) are a separate component, `IncomingInvitations`.

## Scope

**In scope:** a centred dialog to invite by email with a role; a filterable table of every non-cancelled
invitation the manager has sent; a details sheet per invitation (status banner, sender, history);
resend and cancel (cancel shows a toast with "Înapoi" that restores it).

**Out of scope:** pagination; editing an invitation; bulk actions.

---

## Actors

| Actor | Interface | Role |
|---|---|---|
| Manager / owner | `stafy-web-app` | Sends, inspects, resends, cancels and restores invitations. Only the owner can invite another manager (`profile.is_own_company`) |

---

## Data Objects

### Referenced (not owned)

- `InvitationOut` (`stafy-backend/stafy/invitations/schemas.py`) — row shape: `invited_email`,
  `invited_role`, `sent_by_name`, `status`, `created_at`, `resent_at`, `expires_at`, `responded_at`,
  `invited_user_id`.

### Owned

None.

---

## Lifecycle

N/A — the backend owns the state (`pending | accepted | rejected | expired`; cancelled rows are not
returned). Cancel is undone by `POST /invitations/{id}/restore`.

---

## Derived / Aggregated Data

Status counts in the filter select are computed client-side from the loaded list. "Trimisă" in the table
is `resent_at ?? created_at`; the sheet shows both steps. "Expiră în N zile" comes from `expires_at`.

---

## User Flows

1. **Invite**: "Invită angajat" opens `InviteDialog` (email, plus a Angajat/Manager switch for owners).
   Success closes it, shows a toast and moves to the Invitații tab.
2. **Inspect**: click a row (or a phone list row) opens `InvitationDetails`.
3. **Resend**: row hover action or sheet button; resets expiry to 7 days and turns `expired` back into `pending`.
4. **Cancel**: row hover action or sheet button; toast "Invitația pentru X a fost anulată." with "Înapoi".
   Undo calls restore; it can fail (409 newer pending invitation or seats full) and says so in a toast.
5. **Accepted invitation**: the sheet footer offers "Vezi profilul" (`/team/$employeeId`) via `invited_user_id`.

---

## Information Architecture

Tab of Echipă; no nav item. Filters: search by email, status select with counts (including `rejected`).

---

## UI / Layout

- `features/invitations/components/`: `InviteDialog` (a `Sheet`), `InvitationsTable` (desktop table with
  hover actions, phone list), `InvitationDetails` (a `Sheet`), `InvitationStatus` (`StatusDot`, the
  pending dot pulses).
- The table uses the shared `TH`/`TD` from `components/ui/rows.ts` (`docs/ui-guidelines.md` Tables); row actions sit in `hover-reveal`.
- Dates `dd.mm.yyyy`, relative days via `features/invitations/utils.ts`.

---

## Data Access

`features/invitations/hooks/useInvitations.ts`: `useInvitations`, `useSendInvitation`,
`useResendInvitation(invitation)`, `useCancelInvitation(invitation)`, plus the incoming-side
`useMyInvitations`, `useAcceptInvitation`, `useRejectInvitation`. Mutations invalidate
`invitationQueryKeys.sent` and the company dashboard (pending count). Error codes map to Romanian
messages (`invitation_already_pending`, `invitation_not_actionable`, `invitation_role_not_allowed`, ...;
`seats_limit_reached` through the shared map in `services/apiErrors.ts`).

---

## Special Aspects

- The restore call used by the undo toast is a plain function, not a hook: the toast outlives the page.
- Job titles are no longer part of an invitation (neither sent nor shown).

---

## Deferred

- Pagination and company-wide (all managers) invitation lists.

---

## Manual Testing Procedure

1. As owner, open `/team`, "Invită angajat", send to a new email as Manager: toast, Invitații tab shows it pending.
2. Click the row: banner "Linkul expiră …", history shows "Trimisă de …". Retrimite: history gains "Retrimisă".
3. Anulează invitația, then "Înapoi" in the toast: it returns to the list as pending.
4. Accept it from the invited account: status Acceptată, sheet shows "Vezi profilul".
