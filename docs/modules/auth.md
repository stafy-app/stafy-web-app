# Auth & Onboarding

Firebase-based sign-in for `stafy-web-app` (managers and employees — employees use the `/me`
personal shell only, see `docs/modules/personal-workspace.md`), plus the mandatory onboarding step
managers/admins complete once, right after their first login. Every account registered through this
app is the owner of its own new company; if its email already has a live invitation, that company
starts on the free `solo` plan instead of the 45-day trial (the invitation decides the plan, the
form has no role choice). An employee gets into a company through an invitation (register-time
auto-join, or accepting it afterwards) and has no onboarding step while they work there. Route protection, session state, and the
onboarding gate all live together here because they're one continuous gate chain in `AppLayout`.

## Scope

**In scope:** Firebase email/password registration (always `role: 'owner'`, no role choice) and
sign-in from `stafy-web-app`, session state via `onAuthStateChanged`, route
protection (layout gates), confining the `employee` role to `/me*` (with redirect back to `/me` for
company routes), and the mandatory manager/admin onboarding form (organization name/city/address +
job title) that gates every other page until completed.

**Out of scope (this release):** password reset / forgot-password, email-verification UX,
social/OAuth providers, an admin panel to manage the `job_titles` picklist (the table exists and is
seeded, but nothing edits it yet — see Deferred).

---

## Actors

| Actor | Interface | Role |
|---|---|---|
| Owner | `stafy-web-app` | Registers/logs in, completes company onboarding once, then uses company + personal shells. An account registered through this app is the owner of its own new company unless register-time auto-join places it in an inviting company (see below) |
| Manager (non-owner) | `stafy-web-app` | A second manager in an owner's company, joined via invitation. Logs in and uses company + personal shells; never onboards the owner's company |
| Employee | `stafy-web-app` | Registers through the same form as everyone else (always `role: 'owner'` — there is no role choice); an email with a live invitation gets a `solo` personal company (still owned by them) instead of the trial. Joins the company by register-time auto-join when exactly one pending invitation matches, otherwise by accepting from the incoming-invitations card. Works in the `/me` personal shell, no onboarding step while employed there. If removed from the company, lands as the owner of their own personal company (onboarding first) |
| Backend | FastAPI (`stafy-backend`) | Verifies Firebase ID tokens, provisions/syncs `users` rows, stores onboarding data |
| Firebase Auth | Google-managed service | Owns credential storage, issues and verifies ID tokens |

This app confines the `employee` role to the personal shell rather than blocking it outright — the
inverse of `stafy-mobile`, which blocks `manager` entirely. `admin` is allowed through both
onboarding and the app; this wasn't separately litigated, just defaulted to "allow" since nothing
here has an admin-specific concern.

`UserOut.role` on the wire is one of `employee`, `manager`, `owner`, `admin` — computed per request
from the caller's active company membership (`admin` for a platform admin), not a stored column.
The register-time input is separate and narrower: `UserRegisterIn.role` accepts only
`employee`/`manager`, and this app always sends `manager`. Every registrant gets their own new
company; a `manager` registrant holds an `owner` membership there, so the `UserOut` they get back
reads `role: 'owner'`. The exception is register-time auto-join: if exactly one live invitation is
pending for the registrant's email, the backend adds a membership in the inviting company with the
invitation's `invited_role` and makes that company active, so the wire role reads that invited
role (`manager` or `employee`) instead. Either way, a wire role of `manager` always means "active
in another owner's company through a manager invitation" (auto-joined at register or accepted
later). Company-manager checks in this app go through `isCompanyManager(role)`
(`src/utils/companyRole.ts`), which accepts both.

---

## Data Objects

### Referenced (not owned)

Same as `stafy-mobile/docs/modules/auth.md` — Firebase owns `uid`, `email`, `email_verified`, and
the password credential. The backend never sees a password, only a verified ID token.

### Owned

Existing `users`/`companies` table fields, plus a new `job_titles` table:

| Field | Table | Type | Notes |
|---|---|---|---|
| `job_title` | `users` | `str \| null` | Free text — NOT the `role` enum, manager-only. Client offers a picklist (from `job_titles`) + "Altceva" custom option; backend stores whatever string arrives. Always `null` for employees — no employee-facing field writes it |
| `onboarding_completed` | `users` | `bool`, default `false` | Gates `AppLayout`/`OnboardingLayout` for manager/admin. Set `true` unconditionally at register time for `role: 'employee'` (`UserRepository.create_firebase_user`) — employees have no onboarding step to gate on |
| `city`, `address` | `companies` | `str \| null` | Set once, at manager onboarding only |

**`job_titles`** — global reference list for the onboarding picklist, not a foreign key on
`users.job_title` (that stays free text so "Altceva" can save anything). `id`, `label` (unique),
`is_active`, `created_at`. Seeded directly in its migration
(`alembic/versions/0ba02102c0ce_add_job_titles_table.py`) with: Owner, Director, Administrator,
Coordonator, Manager HR, Manager Operațional. No write endpoint exists yet — see Deferred.

---

## Lifecycle

```
                createUserWithEmailAndPassword        POST /api/v1/auth/register (role: 'owner')
(no account) ─────────────────────────────────► (Firebase only) ───────────────────────────► provisioned,
                                                                                             onboarding_completed = false

(an invited employee is provisioned by this same register call; register-time auto-join then makes the inviting company, which is already onboarded, their active company)

provisioned ──── signInWithEmailAndPassword ────► POST /api/v1/auth/login ────► synced

manager/admin, onboarding_completed=false ── PATCH /users/me/onboarding ──► onboarding_completed=true

synced, onboarded ──── logout() ────► (no account)
```

`onboarding_completed` never resets to `false` — there's no "re-onboard" flow. Once set (at
register for employees, via the manager form otherwise), the `OnboardingLayout` gate sends the caller to `/`
or `/me` instead of showing the form again.

---

## Derived / Aggregated Data

None owned here — `useProfile()` (existing, TanStack Query, `staleTime: 60s`) is both the profile
cache and the source `AppLayout`/`OnboardingLayout` read `role`/`onboarding_completed` from. No
separate auth-state cache exists (see Special Aspects for why that's a deliberate simplification
vs. `stafy-mobile`).

---

## User Flows

### Flow 1: Register
1. `/register` → `RegisterPage.tsx`, a single-step form: first name, last name, email, password, the required, unticked `LegalConsentCheckbox` (accept the Terms + read the Privacy notice, both linking to stafy.ro, `src/utils/legalLinks.ts`), then submit. No role choice is presented. `?email=` (the invitation email's "Creează-ți contul" button, validated by `registerRoute`'s `validateSearch`) pre-fills the email field, still editable. `CompleteRegistrationPage` carries the same checkbox.
2. `createUserWithEmailAndPassword(auth, email, password)` (`AuthProvider.tsx`).
3. `getAuth().registerUser({ first_name, last_name, role, accept_terms: true })` — `role` is always `'owner'`, hardcoded in `RegisterPage`; `accept_terms` is always `true` because the form can't submit without the checkbox.
4. On success, `AuthProvider` sets `firebaseUser`. The new manager has `onboarding_completed=false`, so `OnboardingLayout`'s gate sends them to `/onboarding` — no navigation logic in `RegisterPage` itself.
5. On backend failure after step 2 succeeded: Firebase account is left in place (no rollback, same as mobile) — distinct error message, no auto-retry.

### Flow 2: Login
1. `/login` → `LoginPage.tsx`: email, password.
2. `signInWithEmailAndPassword` → `getAuth().loginUser()`.
3. On 404 (orphaned Firebase account, no backend row): `login()` sets `firebaseUser` to the real
   Firebase session (the happy-path `setFirebaseUser` below never runs on this branch) and throws
   `OrphanRegistrationError`; `LoginPage` catches it and navigates to `/complete-registration`
   (Flow 6) instead of showing an error.
4. On success, gate redirects to `/` (if onboarded) or `/onboarding` (if not).

### Flow 3: Onboarding (mandatory, once)
1. Manager lands on `/onboarding` (redirected there by `AppLayout` or `OnboardingLayout`, or navigates to `/` and bounces back) → `OnboardingPage.tsx`.
2. Form: organization name, city, address, job title (`useJobTitles()` populates the picklist from `GET /api/v1/job-titles`; "Altceva" reveals a free-text input, pre-selected by default here since the seeded titles are company-leadership roles a manager is likely to hold).
3. Submit → `useCompleteOnboarding()` → `PATCH /api/v1/users/me/onboarding` → invalidates the `['profile']` query.
4. `useProfile()` refetches with `onboarding_completed: true` → `AppLayout`'s gate re-evaluates and renders the real app — no manual `navigate()` call anywhere in this flow, the gate reacting to the refetched profile is what moves the manager forward.
5. A person with pending invitations sees them as the same accept/reject card the app shell uses (`IncomingInvitations`); the company form is hidden behind a "Vreau să-mi creez propria companie" link until they click it (`wantsOwnCompany` in `OnboardingPage`). Without pending invitations the form shows directly. Accepting one makes the inviting company their active company, `onboarding_completed` becomes true, and the gate leaves `/onboarding` without the form ever being filled in.

Employees have no onboarding flow — `onboarding_completed` is true on the wire because their
active company is the inviting company, which the owner already onboarded. There's nothing left to collect: name comes from register, and employees have no company/job-title data to
gather (`job_title` stays `null` for every employee row — see Special Aspects for why a job-title
step doesn't fit employees).

### Flow 4: Session hydration (cold start / page refresh)
1. `AuthProvider` subscribes to `onAuthStateChanged` once, sets `authResolved: true` on the first callback (with `firebaseUser` or `null`).
2. Every gate (`AppLayout`, `AuthLayout`, `OnboardingLayout`) renders a `FullscreenSpinner` until `authResolved` — this is the only thing preventing a flash of the wrong screen.

### Flow 5: Logout
1. `logout()` (from `useAuth()`) → `signOut(auth)` → `firebaseUser` becomes `null` → `AppLayout`'s gate redirects to `/login`.
2. Also triggered automatically if an `employee` role is detected (see Special Aspects).

### Flow 6: Orphan-registration recovery
1. Reached via Flow 2 step 3 (`OrphanRegistrationError`), or when a stored Firebase session loads
   and `GET /profile` 404s (`SessionGate` redirects) — `firebaseUser` is guaranteed set at this
   point, and it is the *stored session's* account that the form registers, whatever email was last
   typed at login. The page therefore shows the signed-in email and a sign-out link. Dev builds keep
   the Firebase session per tab (`browserSessionPersistence` in `src/services/firebase.ts`) so a
   session left over from a real account doesn't follow every local run; production keeps the
   SDK's persistent default.
2. `/complete-registration` → `CompleteRegistrationPage.tsx`: a single form with first name and
   last name only. No role choice is presented — `role` is always `'manager'`, hardcoded, same as
   `RegisterPage`.
3. `completeRegistration()` calls `getAuth().registerUser({ first_name, last_name, role })`
   directly against the already-signed-in session — no `signInWithEmailAndPassword` call, unlike
   Flow 1/2.
4. On success: `setFirebaseUser(auth.currentUser)`, then the page calls `navigate({ to: '/' })`
   explicitly — `CompleteRegistrationLayout`'s gate only checks "signed in", not "onboarded" (it
   can't; no profile exists until this call succeeds), so it can't declaratively catch this
   transition the way `AuthLayout` catches a successful login/register. `AppLayout`'s own gate takes
   over from `/` and redirects to `/onboarding` (same destination a fresh `register()` reaches).
5. On repeated backend failure: same generic distinct-error message as Flow 1 step 5, retryable from
   the same screen — no dead end.
6. A "Deconectează-te" action calls `logout()` with no manual navigate — `CompleteRegistrationLayout`'s
   own gate (`!firebaseUser` → `/login`) handles the redirect, same pattern as everywhere else `logout()`
   is called in this app (e.g. `Sidebar.tsx`).

---

## Information Architecture

```
_auth  (AuthLayout — signed-out only, redirects to / if already signed in)
├── /login
└── /register

_onboarding  (OnboardingLayout — signed-in only, redirects to / or /me once completed)
└── /onboarding    (manager/admin only — organization + job title; employees never land here,
                     onboarding_completed is already true for them, see Flow 3/Lifecycle)

_complete-registration  (CompleteRegistrationLayout — signed-in only, no profile/onboarding check)
└── /complete-registration   (see Flow 6)

_app  (AppLayout — signed-in + onboarded; employees confined to /me*)
├── /            (Dashboard, manager only — employees redirect to /me; platform admins use it like an owner)
├── /team, /team/$employeeId, /invitations, /reports, /settings (manager only — employees redirect to /me)
└── /me, /me/attendance, /me/history, /me/rates (company roles — the personal shell, see personal-workspace.md)

_admin  (AdminLayout — signed-in + platform admin; anyone else redirects to /)
└── /admin, /admin/companies, /admin/audit, /admin/account   (see admin-dashboard.md)

Five sibling root-level layouts (`_auth`, `_onboarding`, `_complete-registration`, `_app`, `_admin`), each
gating independently rather than one shared guard — see Special Aspects for why.
`_complete-registration` can't reuse `_onboarding`'s gate: `OnboardingLayout` requires `useProfile()`
to succeed, but an orphaned account has no profile at all yet — that's the whole reason it's stuck.

### Access decision table

This table summarizes the current client-side route gates. Backend authorization remains authoritative
for protected API operations; a frontend redirect is navigation behavior, not a security boundary.

| Route/layout | Condition | Result |
|---|---|---|
| Any auth-dependent layout | Firebase session has not resolved | Show the fullscreen spinner |
| `/login`, `/register` (`AuthLayout`) | No Firebase user | Render the requested auth page |
| `/login`, `/register` (`AuthLayout`) | Firebase user exists | Redirect to `/`; the app layout then chooses the allowed destination |
| `/complete-registration` | No Firebase user | Redirect to `/login` |
| `/complete-registration` | Firebase user exists | Render recovery without requiring a backend profile |
| Authenticated app/admin shell (`SessionGate`) | No Firebase user | Redirect to `/login` |
| Authenticated app/admin shell (`SessionGate`) | Profile request returns 404 | Redirect to `/complete-registration` |
| Authenticated app/admin shell (`SessionGate`) | Profile request reports a blocked user or suspended company | Show `AccessBlockedScreen` |
| Authenticated app/admin shell (`SessionGate`) | Profile requires current legal acceptance | Show `LegalAcceptanceScreen` before the shell |
| Authenticated app/admin shell (`SessionGate`) | Profile request fails for another reason and no profile data is available | Show a profile error with a retry action; if cached profile data exists, keep the shell visible with a stale-data warning and retry action |
| `/onboarding` (`OnboardingLayout`) | Signed in, profile loaded, onboarding incomplete | Render onboarding |
| `/onboarding` (`OnboardingLayout`) | Profile is loading | Show the fullscreen spinner |
| `/onboarding` (`OnboardingLayout`) | Profile request returns 404 | Redirect to `/complete-registration` |
| `/onboarding` (`OnboardingLayout`) | Profile request reports a blocked user or suspended company | Show `AccessBlockedScreen` |
| `/onboarding` (`OnboardingLayout`) | Profile request fails for another reason and no profile data is available | Show a profile error with a retry action; cached profile data stays visible with a stale-data warning |
| `/onboarding` (`OnboardingLayout`) | Profile says onboarding is complete | Redirect employees to `/me`, other roles to `/` |
| Company/personal app routes (`AppLayout`) | Role is `employee`, path is outside `/me` and `/me/*` | Redirect to `/me` and set a one-time message |
| Company/personal app routes (`AppLayout`) | Role is not `employee` and onboarding is incomplete | Redirect to `/onboarding` |
| `/admin/*` (`AdminLayout`) | Profile role is not `admin` | Redirect to `/` |
| `/admin/*` (`AdminLayout`) | Profile role is `admin` | Render the admin console |

`SessionGate` is shared by `AppLayout` and `AdminLayout`; `OnboardingLayout` and
`CompleteRegistrationLayout` intentionally have their own checks. In particular, legal acceptance
is currently enforced by `SessionGate`, not by those two standalone layouts. A profile request that
fails without cached data shows an explicit retry state; cached profile data stays usable with a
warning while retry is available. Preserve these distinctions when changing gates, and review the
table alongside those layout implementations.

---

## UI / Layout

`LoginPage`, `RegisterPage`, `OnboardingPage`, `CompleteRegistrationPage` share one visual pattern,
built from `src/components/auth/`:

- **`AuthShell`** — the page frame used by `AuthLayout`, `OnboardingLayout` and
  `CompleteRegistrationLayout`: a warm canvas (`--color-warm`) with two soft brand-orange glows,
  content centered, `px-4` gutter. `AuthLayout` also passes `aside={<AuthAside />}`, which adds a
  full-bleed dark brand panel (`--color-night`/`--color-night-deep` gradient, headline, three benefit
  lines, the trial note) as a left column flush with the viewport edges (flush with the left edge, a `py-4` gap above and
  below so it floats, right corners rounded, `--shadow-aside` for depth) from the `lg` breakpoint up; below that only the form shows.
- **`AuthCard`** — wordmark above a white `rounded-[24px]` card (`--shadow-lg`, hairline ring) with
  the page title and optional subtitle; `widthClass` widens it for onboarding.
- **`AuthField`** — a DaisyUI v5 `fieldset`/`fieldset-legend` + `input` pair restyled as a soft
  filled field (`--color-surface-2`, brand focus ring via `--shadow-focus`). An optional `delay` (ms)
  staggers its entrance with the shared `animate-fade-slide-in` keyframe; omitted for fields that
  mount on interaction (onboarding's "Altceva" fieldset passes `0`).
- **`AuthError`** — soft error banner (`--color-error-soft`), `role="alert"`.
- **`authStyles.ts`** — the shared class strings (`AUTH_INPUT`, `AUTH_SELECT`, `AUTH_LEGEND`,
  `AUTH_SUBMIT` = full-width pill `btn-primary`, `AUTH_LINK`). Forms use DaisyUI v5 classes
  (`fieldset`/`fieldset-legend`/`input`/`select`), never the v4 `form-control`/`label-text`/
  `input-bordered`.

Login, Register and Onboarding stagger their entrance (the card header and each field/button carry
`animate-fade-slide-in` with an increasing `animationDelay`); `CompleteRegistrationPage` has no
stagger — a rare recovery-path form doesn't need it. The new tokens `--color-warm`, `--color-night`
and `--color-night-deep` live in the theme block of `src/App.css`.

`FullscreenSpinner` (`src/components/layout/FullscreenSpinner.tsx`) is the one shared loading
state across all three gates — `bg-[var(--color-page)]` + a DaisyUI `loading loading-spinner`.

**Mobile gutter.** `AuthShell` carries `px-4` on its centering container — without it, the card touches the viewport edge on any screen narrower than its max width (every phone).

---

## Data Access

- `POST /api/v1/users/me/legal-acceptance` — `{accept_terms: true}` → current Terms/Privacy versions + timestamp. Called by `LegalAcceptanceScreen`, which `SessionGate` renders instead of the app while `GET /profile` reports `needs_legal_acceptance: true` (accounts created before acceptance existed, or after a version bump in stafy-backend's `stafy/core/legal.py`).
- `POST /api/v1/auth/register` — `{first_name, last_name, role, accept_terms: true}`, Bearer Firebase ID token → `UserOut`. This app always sends `role: 'owner'`, hardcoded in both `RegisterPage` and `CompleteRegistrationPage` — see Flow 1/Flow 6. Also the endpoint Flow 6 (`completeRegistration()`) calls, reusing the token from the already-signed-in session instead of one just minted by `createUserWithEmailAndPassword` — same request shape either way, the backend can't tell the two calls apart.
- `POST /api/v1/auth/login` — Bearer token only → `UserOut`.
- `GET /api/v1/profile` — `UserOut` (now includes `job_title`, `onboarding_completed`).
- `PATCH /api/v1/users/me/onboarding` — `require_company_role(min="owner")` (a platform admin also passes; a non-owner manager gets a 403 — the company already belongs to its owner). Body: `OnboardingIn {organization_name, city, address, job_title}` (all required strings). → `UserOut`. Backed by `UserRepository.complete_onboarding()` — one atomic commit across `companies` + `users`, following the same exception as `create_firebase_user`/`create_activity_with_rate_for_user` (see `stafy-backend/CLAUDE.md`).
- `GET /api/v1/job-titles` — any authenticated user. → `JobTitlesListOut {data: [{id, label}]}`, active rows only, ordered by `id`.

All four routes' error responses carry `ErrorOut`/`ValidationErrorOut` per the standing convention.

---

## Special Aspects

**No manual storage cache, unlike `stafy-mobile`.** Mobile hand-rolls a `stafy_userData` cache in
SecureStore/localStorage because it has no query library on the profile fetch. Web already has
`useProfile()` backed by TanStack Query — that's the cache. `AuthContext`/`AuthProvider` only ever
track Firebase's own `firebaseUser`/`authResolved`, nothing persisted by this module directly.

**`isAuthenticating` ref guard — carried over from mobile, still necessary.**
`onAuthStateChanged` fires the instant `signInWithEmailAndPassword`/`createUserWithEmailAndPassword`
resolve internally, before `login()`/`register()` in `AuthProvider.tsx` finish talking to the
backend. Without the guard, the listener's hydration path would race ahead of the backend call.
`login()`/`register()` set `firebaseUser` themselves on success; the listener only handles
cold-start hydration and out-of-band sign-outs while the ref is `false`.

**Layout gates, not `beforeLoad` + router context.** Considered and rejected: TanStack Router's
`beforeLoad` needs auth resolved before the first route load (a promise cached on the first
`onAuthStateChanged` fire) plus `router.invalidate()` calls after every login/register/onboarding
submit. Three per-layout gates (`AppLayout`, `AuthLayout`, `OnboardingLayout`), each reading
`useAuth()` + `useProfile()` directly and rendering `<Navigate>`/`<FullscreenSpinner>`/`<Outlet>`,
do the same job with less machinery — and the onboarding gate slotted in as a fourth branch in
`AppLayout` with no new pattern needed.

**`employee` confined to the personal shell, not blocked — inverse of `stafy-mobile` in shape but
not in mechanism.** Mobile blocks `manager` outright (dedicated blocked screen); `AppLayout` instead
keeps employees signed in and redirects company routes to `/me` with the same sessionStorage flash
message `LoginPage` already
consumed (the helper is message-agnostic). The `/me*` routes themselves need no gate — they were
already role-agnostic reads, and the role variations (rates read-only, bonus editor hidden) live at
the call sites, not the router. Do not confuse this with mobile's manager-block memory; they're
opposite gates on opposite apps.

**Employees have no onboarding step — `onboarding_completed` is set `true` at register time.**
`UserRepository.create_firebase_user` sets `onboarding_completed=(role == "employee")` directly on
the new row. There's nothing an employee-specific onboarding form could usefully collect: name comes
from `UserRegisterIn` at register (every role), and employees have no company row to configure and
no job-title field to fill — the seeded `job_titles` picklist is company-leadership roles (Owner,
Director, ...), not general job functions, so it has no sensible default for a general employee.
`users.job_title` stays `null` for every employee row.

**`job_title` is free text, not a DB enum, despite looking like a fixed list, manager-only.** The
picklist (`job_titles` table) is a suggestion source for the manager onboarding UI, not a constraint
— `users.job_title` has no foreign key to it. This was a deliberate choice: the "Altceva" (other)
option must be able to save an arbitrary string, which a Postgres `ENUM` column would reject.

**Onboarding fields chosen were deliberately minimal.** Only organization name, city, address, and
job title — not industry, company size, phone, or website. Nothing here blocks adding more later;
the endpoint and form both take a flat, easily-extended shape.

**Orphan registration.** If `createUserWithEmailAndPassword` succeeds but the backend call fails
(Flow 1 step 5), the Firebase account is deliberately left in place — no rollback, deletion can
itself fail offline and a half-rolled-back state is worse than a recoverable one. The user can't
re-register (`auth/email-already-in-use`) and a normal login 404s. Self-service recovery is Flow 6
(`/complete-registration`), reached automatically when `login()` throws `OrphanRegistrationError`.
`OrphanRegistrationError` lives in `src/utils/authError.ts`, not `AuthProvider.tsx` — co-locating it
there would make that file export a non-component alongside `AuthProvider`, tripping
`react-refresh/only-export-components`. Same underlying gap and fix shape as
`stafy-mobile/docs/modules/auth.md`'s Special Aspects, adapted to this app's gate-per-layout routing
instead of `router.replace()` calls.

---

## Deferred

| Item | Trigger |
|---|---|
| Admin CRUD for `job_titles` | An admin panel exists to host it |
| Password reset / forgot-password | User-facing request for self-service recovery |
| More onboarding fields (industry, size, phone, website) | Explicit product ask |
