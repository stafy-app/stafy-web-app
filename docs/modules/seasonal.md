# Seasonal effects

Winter and holiday decoration for the web app (snow, lights, greeting card), controlled by the platform admin and switchable per user. Lives in `src/features/seasonal/`; the admin authoring page is `/admin/seasons`, the user's switch is a row in Settings. Backend: `stafy-backend/docs/modules/seasons.md`.

## Scope

**In scope:** reading the platform config (`GET /season`), deciding which layers show today for an area, the user's own on/off switch, the admin Sezoane page (master switch, mode, two yearly windows, per-effect toggles, audience, opt-out, greeting copy and per-message overrides).

**Out of scope (this release):** none.

---

## Actors

| Actor | Interface | Role |
|---|---|---|
| Platform admin | `/admin/seasons` | Edits and saves the platform config |
| Any user, signed in or not | Settings › Account, "Efecte" row | Turns effects off or on for this browser |

---

## Data Objects

### Referenced (not owned)

`GET /season` and `PUT /admin/season` (config owned by the backend). Query key `seasonQueryKeys.config` (`['season']`).

### Owned

- `localStorage['stafy-effects']`: `'off'` or `'on'` (missing = on). `preference.ts` reads and writes it and notifies the same tab and other tabs.
- `SeasonLayer` (`components/SeasonLayer.tsx`): mounted once in `AppLayout` (area `personal` under `/me`, else `company`), `AuthLayout` (`login`) and `AdminLayout` (`admin`). It renders nothing and fetches no effect code unless a layer is on; otherwise it lazy-loads `SeasonEffects` (its own chunk), which draws `Garland` (holidays layer: a sagging string with twinkling bulbs, z 37, colours `warm`/`color` from `lights_style`) and `SnowCloud` (two SVG strips of hand-placed ellipse lobes, rendered at `SCALE` 0.6, sliding by transform; colours are `--cloud-*` custom properties set per theme in `App.css`, because rules that match an ancestor `data-theme` do not apply inside the SVG `<use>` instances) and `Snowfall` (full-screen canvas, z 35, under dialogs; skipped under reduced motion; flakes start behind the cloud when it is on, avoid the cursor on fine pointers, thin out on phones and weak devices, adapt to slow frames, pause while the tab is hidden).
- `SeasonHat` (`components/SeasonHat.tsx`, eager, tiny): a Santa hat on a logo while the holidays layer and `hat` are on; the parent must be `relative` and not clip overflow. Used on the `Sidebar` logo (area `company` or `personal` by path) and the `AuthLayout` header logo (`login`).
- `HolidayGreeting` (`components/HolidayGreeting.tsx`, eager): the card at the top of Acasă (company `DashboardPage`, personal `HomePage`) while the holidays layer and `greeting` are on. Text from `messageFor` (`calendar.ts`: the message of the day from `WINTER_MOMENTS` with the admin's overrides, shortest period winning where two overlap, or the fixed text; `{an}` becomes the year), plus `holidayCountdown` before Christmas and between the holidays when `countdown` is on. Clicking the card opens `GreetingDialog` (lazy chunk, portal, grows out of the card's box and shrinks back, Esc / click outside / button close it): a small sky with `SnowCloud`, `Garland` and `Snowfall` in their `contained` mode (absolute inside the parent; the snow also pauses while off screen), the big countdown or a gift/star, the full text, and "Mulțumim!" which closes and hides the card for today. The close button on the card hides it for today only (`localStorage` key with the date, message id and text length, so an edited message comes back).
- `DayNightSwitch` (`components/DayNightSwitch.tsx`, `.dn-*` rules in `features/seasonal/seasonal.css`): the Temă row of `UserMenu`, the phone `Topbar` and the `AdminSidebar` (replaces the three-icon picker and `ThemeToggleButton`; light/dark only, "Sistem" stays in Setări). A sun that is bitten into a moon, clouds/stars, a shooting star; flakes and a snow cap while the winter layer is on and `frost_switch` is set. Starts the usual circular theme reveal from the knob.
- `SeasonPreview` (`components/SeasonPreview.tsx`): a mock app screen at the top of the admin form showing the draft live (hat, switch, lights, cloud, snow, plus the greeting card for a day picked with a date input; ignores the windows, audience and the user's switch). `GreetingCard` (exported from `HolidayGreeting.tsx`) is the card alone; `HolidayGreeting` adds the visibility rules and the hide-for-today.
- `WINTER_MOMENTS` (`moments.ts`): the dated greeting messages and their default texts; the config stores only overrides keyed by `id`.

---

## Lifecycle

N/A: no states. Whether a layer is on is derived from config, today's date and the user's switch.

---

## Derived / Aggregated Data

- `activeLayers(config, area, date)` (`calendar.ts`) returns `{ winter, holidays }`. Off when the master switch is off or `mode` is `off`; the audience flag for `company`, `personal` or `login` must be true (the `admin` area always passes); `mode` `on` forces both layers; `auto` checks each window.
- A window is `MM-DD` to `MM-DD`, repeating yearly; start after end means it runs over New Year.
- `useSeason(area)` adds the user's switch (honoured only while the config allows opting out). `active` ignores the switch, so the Settings row can show while effects exist.
- While the config is loading or failed, nothing shows: decoration never blocks the app.

---

## User Flows

1. A user opens Settings › Account and flips "Efecte"; the choice persists in the browser.
2. The admin opens Sezoane, edits, and saves; the whole object is sent and the cache updated, so clients pick it up on their next refetch (5-minute stale time).

---

## Information Architecture

Route `/admin/seasons` under the admin layout, sidebar item "Sezoane" in the Operare group. The user's switch is the "Efecte" row below Temă in `AccountSettings`, shown only while an effect is active and opting out is allowed.

---

## UI / Layout

(`features/admin/pages/AdminSeasonsPage`, form in `features/admin/components/AdminSeasonsForm`.) Admin page: `AdminPageHeader`, one `AdminSheet` with sections Stare, Perioade, Efecte, Cine le vede, Felicitare, and a Renunță / Salvează bar (enabled only when the draft differs from the saved config). Windows use `MonthDayField` (month and day selects, no year, 29 February allowed). Each dated message is a collapsed row (name, its dates, "Oprit" when switched off); opening it shows Afișat, the `MonthDayField` start and end (a date equal to the built-in one is stored as unchanged) and the title and text, with the built-in text as a placeholder; an empty field keeps it.

---

## Data Access

`getSeason().getSeason()` (public), `getAdmin().updateAdminSeason(config)` (admin). The generated model marks every field optional; `types.ts` re-declares the complete shape the server always sends (`completeSeason`, applied as the query's `select`).

---

## Special Aspects

**Config is platform-wide, the switch is per browser.** The admin decides what exists; each person can still turn it off, unless the admin disables opting out. The choice is not synced to the server because it is decoration, not account data.

**The snow canvas must not be `desynchronized`.** That context flag lets some Windows GPU/browser combinations (seen in Brave) composite the canvas as an opaque black layer over the whole page, leaving only the flakes and the garland visible. `Snowfall` uses a plain `alpha: true` 2D context.

**Seasons are two layers, not one.** Winter (snow, cloud, day/night switch) and holidays (lights, hat, greeting) have separate windows so Christmas cheer can end earlier than the snow.

---

## Deferred

| Item | Trigger |
|---|---|
| `DayNightSwitch` | Next step of redesign stage 6 |
| Snow inside the greeting dialog (contained canvas) | With the greeting dialog |
| Seasons other than winter (spring, Easter, summer, autumn) | The admin asks for them; the greeting card is gated by the holidays window and the moments table is winter-only, so year-round moments need that gate decoupled first. Orthodox Easter moves yearly, so it needs a computed date, not a fixed `MM-DD` |
