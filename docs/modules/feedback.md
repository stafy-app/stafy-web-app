# Feedback

A small sheet to write to the team from anywhere in the signed-in app. Lives in `src/features/feedback/`; opened from the sidebar's feedback row (company and personal shells, desktop) and, on phones, from the account entry once the phone shell exists. Sends to `POST /api/v1/feedback` (see the backend's `docs/modules/feedback.md`).

## Scope

**In scope:** the feedback sheet (kind picker, message, automatic page/version attachment, send, confirmation), its mutation hook, and the sidebar entry point.

**Out of scope (this release):** reading or replying to messages; attachments or screenshots; the admin console (untouched).

---

## Actors

| Actor | Interface | Role |
|---|---|---|
| Any signed-in user | Sidebar feedback row → sheet | Writes and sends a message |

---

## Data Objects

### Referenced (not owned)

Profile (`useProfile`): the sender's email, shown as the address replies go to.

### Owned

None — no client state outlives the sheet; the form resets every time it opens.

---

## Lifecycle

The sheet has two views: the form, and a confirmation shown after a successful send. N/A for data lifecycle (nothing is stored client-side).

---

## Derived / Aggregated Data

N/A — the attached context is the current route's page name plus the app version (`__APP_VERSION__`), computed when the sheet opens.

---

## User Flows

1. The user clicks the feedback row in the sidebar; the sheet opens with the kind defaulted to a problem report and the attachment on.
2. They pick a kind (the textarea placeholder follows the kind), write at least three characters, and may untick the attachment.
3. Send (button or the modifier+Enter shortcut) calls the mutation; on success the sheet shows a thank-you view, on failure a toast carries the mapped error and the text is kept.
4. A rate-limit answer (429) shows a message asking them to try again later.

---

## Information Architecture

No route. A `Sheet` (`src/components/ui/Sheet.tsx`, bottom sheet on phones) rendered by `Sidebar`, with open state local to it. The kind picker reuses `Segmented`. The sidebar row sits above the account row.

---

## UI / Layout

- Intro line, then three equal kind choices (problem, idea, other) as a radio group, then a labelled textarea (min height ~112 px, 2000-character limit), then the attachment checkbox with the context chip on its right.
- Footer: a muted "replies go to {email}" line and the primary send button, disabled until the trimmed message has 3+ characters.
- Confirmation view: a success-tinted round check, short heading, one sentence, close button.
- Tokens only (`bg-surface`, `border-line`, `text-ink-muted`, ...); shared primitives from `src/components/ui/`; the radio group may reuse `Segmented` if its shape fits, otherwise a small local component.

---

## Data Access

`POST /api/v1/feedback` through the generated client, wrapped in a `useMutation` under `src/features/feedback/hooks/`. No query data, so no query keys; the feature folder has `components/` and `hooks/` only. Errors go through `getCodedErrorMessage`.

---

## Special Aspects

**Form state resets by remounting.** The sidebar gives the sheet a new `key` each time it opens, so the form always starts empty and no reset effect is needed.

**Page label is a name, not a URL.** The attachment carries the page's display name (and no query string or ids), so no employee or company identifier leaks into a message by accident.

---

## Deferred

| Item | Trigger |
|---|---|
| Entry on phones | The phone shell (account sheet) is built, with the Personal stage |
| Screenshot attachment | Messages repeatedly need visual context |
