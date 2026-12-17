# Command palette

`Ctrl/⌘ K` (or the search field at the top of the desktop sidebar) opens a dialog with one field: pages, actions, help and, in the company shell, people. Lives in `src/components/layout/CommandPalette.tsx`; the command list is assembled from per-feature `commands.ts` files.

## Scope

**In scope:** the dialog (search, groups, keyboard, highlight), the `Command` contract (`src/lib/commands.ts`), one `commands.ts` per feature, the sidebar trigger, the `N` shortcut for a new entry.

**Out of scope:** searching time entries or reports, recent items, a service-side search.

---

## Actors

| Actor | Interface | Role |
|---|---|---|
| Any signed-in user | `Ctrl/⌘ K`, sidebar "Caută…" field (desktop), search icon in the top bar (phones) | Jumps to a page, runs an action |

---

## Data Objects

### Referenced (not owned)

Profile (role), subscription (`restriction`/`plan_status` → `readOnly`), theme preference, install state, and the roster of the current month (`useTeamMembers`, fetched only while the palette is open in the company shell for owner/manager).

### Owned

`paletteStore.ts`: open flag (module-level, like `tourStore`). The query and selection live in the dialog, which is mounted only while open.

---

## Lifecycle

Mounted once in `AppLayout`. The dialog mounts on open (fresh query), closes on Esc, backdrop click, or running a command.

---

## Derived / Aggregated Data

`CommandContext` (workspace from the route via `workspaceOf`, `canSwitch`, `readOnly`, `installed`, `theme`) feeds each command's `visible` and `hint`. Search folds case and diacritics over label + `keywords`. People show only while searching (max 6).

---

## User Flows

1. Type, ↑/↓, Enter. Pages and actions navigate; dialog actions add a search param to the current page; others call `run`.
2. **Theme**: three commands (luminoasă, întunecată, automată), the active one shows "Activă".
3. **N** (personal workspace, not while typing or with another dialog open) opens "Pontaj nou" (`useNewEntryShortcut`, mounted by `EntryDialogHost`).

---

## Information Architecture

Each feature exports a `Command[]` from `src/features/{feature}/commands.ts` (dashboard, team, reports, audit, settings incl. theme, personal-workspace, pwa-install, tour); `components/layout/shellCommands.ts` holds the workspace switch. A command is a page (`to`, typed against the router's `routesByPath`, so a removed route breaks the build), a dialog opener (`search` only: `?entry=new`, `?install=1`; with `to`: `/team?invite=1`) or a `run` function. Groups: Pagini, Echipă (search only), Acțiuni, Ajutor.

---

## UI / Layout

Native `<dialog>` (focus trap, Esc), 560 px, top 12vh, `cmd-in` entrance (8 px drop, 200 ms), blurred scrim; combobox/listbox/option roles with `aria-activedescendant`. Sidebar trigger looks like a field with the key badge; collapsed rail shows the icon only.

---

## Data Access

No backend call of its own; reuses the cached roster and subscription queries.

---

## Special Aspects

- The workspace (Companie/Personal) is derived from the URL (`workspaceOf`), not stored, so any link or command that lands on `/me*` switches the sidebar too.
- Palette-opening search params are read by their hosts (`EntryDialogHost`, `InstallHost`, `TeamPage`) and cleared on close.

---

## Deferred

| Item | Trigger |
|---|---|
| Search in time entries / reports | Asked for |
