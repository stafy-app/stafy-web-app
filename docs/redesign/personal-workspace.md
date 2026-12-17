# Personal workspace (`/me`)

Prototype: `Personal.jsx` (wrapper), `PersonalDesktop.jsx` (≥ 768 px), `PersonalMobile.jsx` (< 768 px), timer in `Shell.jsx` (`useTimer`, `writeTimer`, `HeaderTimer`). Current app: `docs/modules/personal-workspace.md`, `src/pages/me/*`.

Used by employees **and** by owners/managers in personal mode — same pages, role differences stay small conditionals (`is_own_company` for rates, as today).

## Pages

| Page | Prototype | vs app today |
|---|---|---|
| **Acasă** (`me`) | Desktop `DHome`: "Setează-ți tarifele" banner (no rates) · `TodayBanner` ("azi n-ai pontat → repetă ultimul pontaj") · `TimerBar` · `BalanceHero` · "Ore pe zi" bar chart + "Pe activități" table · "Ultimele pontaje" (8) → "Tot istoricul". Phone `MHome`: summary, `TimerBar`, list. | Replaces the KPI cards + donut dashboard (`GET /dashboard/me`). |
| **Pontaj** (no page) | There is **no Pontaj page or nav item**: `me-attendance` renders Istoric. New entry = `EntryDialog` (desktop, centred form, "Pontaj nou" in the top bar) / `AddEntrySheet` (phone, "+" button). | Today a full attendance form page (`/me/attendance`). Becomes a dialog opened from the top bar, Acasă, the "+" button, palette action `N`, or the timer; the route redirects to `/me/history`. |
| **Istoric** (`me-history`) | `DHistory`: month picker, evolution chart (Brut/Ore, 6/12 months, click a point = month), activity filter + notes search, entries table grouped by day; entry detail dialog (edit/delete). Phone `MHistory` with `Segmented2`. | Has chart + table; adds notes search, activity filter, grouped-by-day, detail dialog. |
| **Tarife** (`me-rates`) | `DRates` table: Activitate · Tarif actual · **Valabil din** · **Tarife anterioare** (inline, e.g. "85 RON/h, 80 RON/h") · Luna aceasta (hours · RON). Footnote: "Tarifele le setezi tu și alegi de când se aplică". Row click → `DRateDetail` / `DRateEdit` (big amount input with −5/+5 on phone; **effective-from date**). "Adaugă tarif" in the top bar. | Has add/edit/delete; adds **effective-dated** rates (user picks the start date) and previous-rates display. Bigger backend change than "history" (B4). |
| **Setări / Profil** (`me-profile`) | Desktop "Setări": tab strip **Cont | Securitate**, one scrolling column: Date personale (name; email read-only; Salvează footer), Temă (3 preview tiles), rows Spațiu ("Treci la Companie"), Aplicație ("Instalează"), Sesiune (email · version · Deconectează-te), Securitate (Resetează parola, danger "Șterge contul" with type-`ȘTERGE` confirm). Phone "Profil": grouped rows + sheets. **Abonament stays** here for a user with no company allocation (decision, not in the design). | Replaces account section reached through Settings. |

## BalanceHero

"Bank balance" card: the month's gross amount large (counts up), cumulative curve across full width with projection (scrub with pointer = a day's value), below it small rows: hours, days worked, average rate, and the difference vs last month (`prevRon`). History page keeps the four analysis cards (`personalKpiItems`).

## Timer (new capability)

`TimerBar` on Acasă, one row like Toggl/Clockify: `[▶] [● Activity ▾] ……… 00:00:00`.

- ▶ starts on the activity in the picker. `ActivityPick` shows the **3 most used** first, then the rest (popover on desktop, bottom sheet on phone).
- Running: ■ stops **and saves the entry directly**; the toast offers "Anulează" and "Editează" (opens the entry form pre-filled: today, start/end rounded to the minute). While running, the picker switches activity; the right side shows elapsed time and the amount earned so far.
- One timer per user: `{ activity, rate, startedAt, stoppedAt? }`. A stopped timer stays frozen until the entry is saved or discarded.
- Phone: `HeaderTimer` (small pulsing time under page titles; tap returns to the bar on Acasă) and a pinned `stafy-tmini` pill at the top while running; short vibration on start/stop where supported.
- Palette action "Cronometru (Start / Stop)".
- **The prototype keeps it in `localStorage`; the README says it must live on the server** so any device shows it running → backend change (`backend-impact.md`, B1). Until then do not ship a localStorage timer; it would silently diverge across devices and break the "one source of truth" rule used for time entries.

Rate for the entry: stamped at stop from the activity's current rate (consistent with `rate_applied` semantics — do not let the client send a rate).

## Mobile specifics

- Single main gesture: "+" in the glass bottom nav → `AddEntrySheet` (inputs 16 px, native date/time pickers wrapped by `NativePickTile`, activity chips `ChoiceChips`, note field).
- Lists instead of big cards, 60 px rows, entry detail in a sheet with edit / delete (delete with confirmation).
- `MonthPicker block` + swipe between months.
- Fab/"+" hides when the keyboard is open or a sheet is up.

## Open points

1. `TodayBanner` ("repetă ultimul pontaj") needs the user's last entry: derivable from `GET …/time-entries` for the current/previous month ✅; confirm no new endpoint.
2. Rate history for self-service rates: same backend gap as the manager's Tarife tab.
3. "Șterge contul" for an owner with a team: `owner_has_team`-style rule probably applies; define in the account-deletion backend item.
4. Notes search on entries: client-side over the month's entries ✅ (no pagination exists); if History ever spans months server-side, revisit.
