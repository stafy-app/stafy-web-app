# Auth, onboarding, tour, seasonal effects

Prototype: `Login.jsx`, `Tour.jsx`, `Seasonal.jsx`. Current app: `docs/modules/auth.md`, `src/features/auth/components/`, `src/layouts/{Auth,Onboarding,CompleteRegistration}Layout.tsx`, `src/features/announcements/components/LoginAnnouncements.tsx`.

## Login / register / forgot / onboarding

Screens in one component: `login | signup | forgot | sent | onboarding`. Form left; on desktop a calm **app preview** on the right (`AuthShowcase`: two floating cards from the app on a warm background); phone shows the form only. Shared kit `AuthField`, `AuthPassword` (show/hide), `AuthSubmit` (loading state), `GoogleButton`, `AuthDivider`.

Delta vs app (`AuthShell` + dark `AuthAside` panel):
- Decided: the prototype's two-card app preview is not built (it says nothing and the two halves don't match). Login/register/forgot use one canvas: `AuthPitch` (headline + benefits) on the left, the form in a white card on the right.
- **Google sign-in: not built** (decided). Drop `GoogleButton` and `AuthDivider` from login and signup.
- Password strength meter on signup (`pwScore`, 0–4 from length/digit/symbol/uppercase). Pure UI.
- Forgot password: `forgot` → `sent` screens (app already has `sendPasswordResetEmail`, today only from Settings → Security; add to the login page).
- **Onboarding** = company name, city, optional address. The job-title field of today's onboarding is **removed** (decided); this needs the backend to stop requiring it (B12).
- Prototype order: Cont nou → Configurează compania → app + company tour starts (`fresh: true`). App order is the same (register → `/onboarding`).
- `LoginAnnouncements` (show-on-login announcements above the form) and the seasonal login layer must keep working (admin authors announcements).

## Guided tour (new)

Two tours, spotlight steps on elements marked `data-tour="…"`; a step whose element is missing (other page, collapsed sidebar) degrades to a plain card.

| Tour | Who / when | Steps |
|---|---|---|
| `company` | Manager automatically after onboarding; replayable | Bun venit · Companie și Personal · Luna curentă · De rezolvat · Activitățile (gate) · Un angajat de exemplu · Profilul angajatului · Tarifele (gate) · Invită angajați · Rapoarte · Descarcă raportul · Căutare rapidă · Ai terminat |
| `personal` | Employee automatically on first sign-in (only this one); manager can replay | Spațiul tău personal · Pontaj nou · Câștigul lunii · Istoric · Tarife · Contul tău · Ai terminat |

Entry points: automatic as above, user menu → "Tur ghidat", command palette → Ajutor, end of the company tour; preview with `#tur-companie` / `#tur-angajat`.

Problems to resolve before building:
1. **Gate steps need data.** "Activitățile" blocks "Mai departe" until the user adds an activity; "Tarifele" until a rate is activated for a **sample employee "Ana"** that exists only while the tour runs. The real app cannot invent an employee in the database. Options: (a) tour is read-only/explanatory, no gates, sample data is a client-side overlay; (b) gates only on real actions that already exist (add an activity). Recommend (a)+(b): keep "add at least one activity" as a real gate, render the sample employee client-side only.
2. **"Seen" flag lives on the server per user** (prototype comment) → backend item (see `backend-impact.md`, B3).
3. Tour code is ~30 KB of positioning logic; evaluate a small library vs hand-rolled (prototype is hand-rolled). Lazy-load it either way, it is needed once per user.

## Seasonal effects (winter 2026)

All of it is decoration, off with one switch:

- `Snowfall` (canvas, sprite-based, 3 depth layers, adaptive quality, fewer flakes on phones/low-power/save-data, pauses when the tab is hidden, flakes avoid the cursor), `SnowCloud` (top edge), `Garland` (string of lights, warm/colour), `SantaHat` on the logo, `DayNightSwitch` (sun → moon, stars, shooting star; snowflakes in winter) replacing the plain theme toggle, `GreetingCard` on Acasă (holiday countdown, day-specific message: 1 Dec, Advent, Moș Nicolae, Ajun, Crăciun, între sărbători, Revelion, Anul Nou, Sf. Ion) that opens into a full greeting dialog (`GreetingDialog`).
- `area`: company | personal | login (admin excluded from the user-facing side).
- Per-user **"Efecte"** switch (user menu, Profil/Setări phone row, Profil desktop): off = nothing decorative or animated. Shown only while effects are actually on screen.

**Config source:** the platform admin authors it (`GET /season`, `PUT /admin/season`; admin page `/admin/seasons`, an admin addition to the redesign). Two yearly windows: winter (snow, cloud, `DayNightSwitch`) 1 Dec - 28 Feb and holidays (lights, hat, greeting, messages) 1 Dec - 7 Jan. The prototype's `WINTER_MOMENTS` table stays in the web-app (`src/features/seasonal/moments.ts`); the config stores only overrides. The user's "Efecte" switch is in Setări (desktop and phone), stored in `localStorage` (`stafy-effects`), and honoured only while the admin allows opting out. Admin console shows the effects too.

Cost/risk notes: canvas snow + garland run on every page, so they must respect `prefers-reduced-motion`, `prefers-reduced-transparency`, `saveData`, and be lazy-loaded outside the season window. Default to **not loaded** when no window is active, so the bundle cost is paid only in season.
