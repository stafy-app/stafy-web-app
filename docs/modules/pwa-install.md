# PWA install

Lets a user put Stafy on the home screen or in the dock. Lives in `src/features/pwa-install/`. The app is installable (web manifest + icons) but has **no service worker**: it never works offline, so nothing is cached and a deploy is live on the next load.

## Scope

**In scope:** `public/manifest.webmanifest`, the PNG icons in `public/icons/`, the install state (`installEnv.ts`), the install sheet, its three entry points (user menu, Setări > Cont, `?install=1`).

**Out of scope:** a service worker, offline writes, push notifications, an update-available prompt (all need a service worker).

---

## Actors

| Actor | Interface | Role |
|---|---|---|
| Any signed-in user (company or personal shell) | User menu row, Setări > Cont "Aplicație" row, `?install=1` | Opens the sheet and installs |

---

## Data Objects

### Referenced (not owned)

None.

### Owned

Module-level state in `installEnv.ts`: the deferred `beforeinstallprompt` event and an `installed` flag, exposed through `useInstall()` (`useSyncExternalStore`). Nothing is persisted.

---

## Lifecycle

`installEnv.ts` is imported by `main.tsx` so the `beforeinstallprompt` listener exists before the app mounts (the event fires once, early). `appinstalled` or `display-mode: standalone` (and iOS `navigator.standalone`) marks the app installed; the entry points then disappear and the sheet shows "Stafy e instalată".

---

## Derived / Aggregated Data

`detectPlatform()`: `ios` (iPhone/iPad, including iPadOS reporting as a touch Mac), `android`, else `desktop`.

---

## User Flows

1. **Browser offers a prompt (Chrome/Edge/Android):** open the sheet, "Instalează Stafy" runs `runInstallPrompt()` (the browser's own dialog); accepted shows a toast.
2. **No prompt (iPhone Safari, Firefox):** the sheet shows only the steps for the user's own device and browser (`detectPlatform` iPhone/Android/computer, `detectBrowser` Chromium/Safari/Firefox: Chrome and Edge get the address-bar button, Safari on a Mac gets File › Add to Dock, Firefox on a computer gets a note to use Chrome or Edge, since it cannot install apps). There is no switch for other devices. The button scrolls to the steps and shows a hint.
3. **Already installed:** sheet shows the confirmation only.

---

## Information Architecture

`InstallHost` (mounted in `AppLayout`) opens `InstallSheet` while the `_app` route's search has `install=1`; `useOpenInstallSheet()` sets it. The command palette (stage 7) uses the same hook.

---

## UI / Layout

`ui/Sheet` (bottom sheet on phones, dialog from `md`): `InstallHero` (the device's screen, phone or desktop window, with the icon dropping in and a glow; `install-drop`/`install-glow` in `features/pwa-install/pwa-install.css`), title, three perks, steps joined by a vertical line. "Instalează" with no browser dialog scrolls to the steps and lights them one after another (`install-step`, `install-num`, replayed on every press). Colours and buttons come from the shared tokens and `BTN_*` classes. The title bar of the installed app and the phone's browser bar follow the page colour, not the brand orange: the `<meta name="theme-color">` is set before first paint (`index.html`) and on every theme change (`CHROME_COLORS` in `lib/theme.ts`, `#f5f6f8` light / `#0a1120` dark, the `--color-page` values); the manifest's `theme_color`/`background_color` are the light value (a manifest cannot follow the theme).  icons are cut from the brand artwork kept in `public/` (`icon_favicon_stafy.png` = rounded icon, `icon_mobile_stafy.jpeg` = full-bleed square, `logo_stafy*.png` = wordmarks; the 2048 px sources are not referenced by the app): `icons/icon-192.png` and `icon-512.png` (rounded, purpose `any`), `icons/icon-maskable-512.png` (full-bleed, hexagon inside the safe zone), `apple-touch-icon.png` (180, full-bleed, iOS rounds it itself), `favicon.ico` (16/32/48), `email-logo.png` (72, loaded by the invitation email from `WEB_APP_URL`). The in-app mark is `src/assets/stafy-icon.png` (256 px, Sidebar, auth screens, install sheet).

---

## Data Access

None; no backend.

---

## Special Aspects

- A `beforeinstallprompt` event can be prompted once: `runInstallPrompt()` clears it before calling `prompt()`.
- `vercel.json` rewrites everything to `index.html`, but files in `public/` are served first, so `/manifest.webmanifest` and `/icons/*` resolve.
- The manifest is static: `start_url` is `/`, which routes by role.

---

## Deferred

| Item | Trigger |
|---|---|
| Service worker (offline shell, update prompt) | Offline writes become a real feature |
| Windows title-bar overlay (`display_override: window-controls-overlay`, app drawn under the title bar) | Wanted; needs `env(titlebar-area-*)` padding and drag regions on the top bar |
