# Design system delta

Prototype source: `colors_and_type.css`, `primitives.jsx`, `motion.jsx`, `index.html` (glass + theme script), `Paleta-Culori.md`. Target: `src/App.css` (`"stafy"` + `"stafy-dark"` DaisyUI themes), `docs/ui-guidelines.md`.

## Tokens

The prototype's token names already match the app's (`--color-ink`, `-soft`, `-muted`, `--color-line`, `-soft`, `--color-surface`, `-2`, `--color-page`, `--color-primary-soft`, `--color-primary-text`, semantic `*-soft`). The prototype was derived from the app, so most of this is a **value diff**, not a new vocabulary.

| Area | Action |
|---|---|
| Light palette | Re-check each light value against `Paleta-Culori.md` (AA-tuned in Dec 2026: `ink-soft #3F4D61`, `ink-muted #5B6B80`, `primary-text #A84800`, `success #15803D`, `warning #B45309`/`warning-text #92400E`, `danger #C62828`, `info #1D4ED8`). Diff against `App.css`, change only what differs. |
| Dark palette | Same exercise (`page #0A1120`, `surface #121B2D`/`#1A2539`, `line #283650`/`#1F2B42`, `primary-soft #33200F`, `primary-text #FFA35C`). |
| New tokens | `--color-primary-soft-strong`, `--color-primary-ring` (exists), `--color-glass`, `--shadow-seg`, `--shadow-fab`, `--shadow-float`, `--shadow-float-lg`, `--shadow-hover`, `--color-nav-shadow`, `--color-scrim`, `--color-scrim-soft`, `--color-scrim-tour`. Add to the theme block of **both** themes, same names (components never branch on theme). |
| Radius | `sm 6 / md 8 / lg 12 / xl 16 / pill 999`. Cards use `lg`. |
| Type | Inter 400–800, scale 44/32/24/20/16/14/12/11; numerals `tabular-nums`, mono only for figures. |
| Focus | `--shadow-focus: none`; focus is an **outline**, no glow. |
| Motion | `--ease-out cubic-bezier(.16,1,.3,1)`, `--ease-inout`, durations 120/180/280 ms. Toast spec: no spring/bounce, 6–12 px travel. |
| Layout vars | `--sidebar-w 228px` (collapsed 72), `--bottomnav-h 64px`. |

Admin shares the theme and inherits value changes; after each stage check `/admin/*` still reads well (contrast, local re-points such as `--color-ink-muted`) in both themes.

## Glass (`.stafy-glass`)

Implemented as the `frosted` utility in `App.css` (DaisyUI already owns `.glass`). `--color-raised` (white light / `#1a2539` dark, `bg-raised`) is the selected-item surface in `Segmented`. The cursor spotlight is built for glass (`--gx/--gy` from `src/lib/glassSpotlight.ts`, inside the `frosted` utility) and for KPI cards (`spotlight` utility).

Everything that floats (command palette, menus, month picker, sheets, dialogs, tooltips, toasts, bottom nav): 68% surface colour + `backdrop-blur 24px saturate(180%)`, a faint top highlight gradient, 1 px inset hairline, long soft shadow, and a cursor-following spotlight (`--gx/--gy` set by one global `pointermove` listener on `.stafy-glass`). Fallbacks: `@supports not backdrop-filter` and `prefers-reduced-transparency` → opaque `--color-surface`.

Plan: one utility class in `App.css` (`@utility glass` or a plain class in the theme layer), one small hook/listener for the spotlight. The spotlight is decoration: skip on touch, skip under reduced motion.

## Primitives to build (shared, `src/components/shared/` or `ui/`)

| Primitive | Rule from the prototype |
|---|---|
| `SURFACE` card | One surface everywhere in Company and Personal: `surface` bg, 1 px `line-soft` border, `radius-lg`. `Panel`, `MCard`, `SetCard`, KPI cards, "Necesită atenție" all use it. Replaces ad-hoc `card` variants. |
| `StatusDot` | State of a thing (activ / în așteptare / expirat): coloured dot + text, no background; optional pulse. |
| `SoftTag` | A property (Manager, Fără tarif, Luna curentă): small rect, 6 px radius, quiet bg. |
| `DeltaTag` | A change in a number (↑ 12 %): green/red pill. Replaces `Delta`. |
| `Empty` | The only empty state: faint icon in a circle + one sentence + optional second line and action; `compact` for lists/search. |
| `InfoTip` | "i" with a portal tooltip. **Rule: explanations live in an "i", not as helper text under fields.** |
| `CoTabs` | Underlined tabs that switch **sections of a page**. |
| `Segmented2` | Segmented control that switches **how the same card is viewed** (metric, period, device). |
| `ModeSwitch` | Company / Personal only. Do not reuse for anything else. |
| `MonthPicker` | **One** month selector app-wide (Company + Personal, desktop + phone): ‹ Month Year ▾ › with round filled arrows; click the label opens a year grid (hours per month if entries are passed): popover on desktop, bottom sheet on phone. Props: `small` (toolbar), `block` (full width, shows "Luna curentă"/"Înapoi la luna curentă"). Replaces `PeriodBar`. |
| `useMonthSwipe` | Phone only: swipe left/right anywhere on the page changes month; ignores charts, inputs, horizontal scrollers. |
| `Sheet` | Bottom sheet on phone (iOS-style curve `cubic-bezier(.32,.72,0,1)`, drag handle/title to dismiss, backdrop dims with drag), centred dialog on desktop. Keeps last content while closing (`useSticky`). Replaces ad-hoc DaisyUI modals for forms/detail. |
| `KpiCards` | Card per figure with a mini chart under it (`KpiArea` cumulative curve with dashed projection, `KpiBars` per day, `KpiDays` day squares, `KpiMix` activity bar, `KpiPeople` overlapping avatars). Scrubbing: big number follows the pointer, returns to the month total on leave. |
| Charts | Hand-rolled SVG in the prototype (`CoStackChart`, `CoHeatmap`, `CoLineChart`, `BarChart`, `EvoLineChart`): scrub/hover dims others and shows a floating card (`ChTip`/`BarTip`); draw-in animation; all off under reduced motion. App has `recharts` (HistoryTab only) + hand-rolled donut: decide per chart whether to keep Recharts or go hand-rolled (prototype behaviour, e.g. scrub-to-dim, is easier hand-rolled). |
| Toast | Prototype toast supports **one or more actions** (e.g. "Anulează" = undo). App's `showToast` has no actions. Extend `lib/toast.ts` (undo pattern is used for cancel-invitation, suspend, delete entry, delete activity). Position/anatomy per `Toast-Spec.md`; glass look from `index.html`. |
| Motion helpers | Built as CSS utilities (`page-in`, `item-in`, `fade-soft`, `grow-y`, `grow-x`, `draw`, `pop`, `chart-tip`, `hover-reveal`, `spotlight`) plus `useCountUp`; no `AnimateIn`/`Stagger`/`DrawPath` components. Originally: `AnimateIn`, `Stagger`, `CountUp`, `DrawPath`. CSS-first (keyframes + `animation-delay`); `CountUp` only where numbers are the hero. Everything gated by `prefers-reduced-motion`. |

## Cross-cutting UI rules (from README + JSX comments)

- Mobile list rows 60 px (`.stafy-mrow`), menu rows 52 px; touch targets ≥ 44 px; inputs 16 px (no iOS zoom).
- Company and Personal each have a desktop and a phone layout; do not assume one responsive layout fits (prototype keeps separate phone variants for lists, headers, nav, settings).
- Destructive confirmations are a dialog; reversible actions are a toast with Undo.
- `prefers-reduced-motion` and `prefers-reduced-transparency` are honoured everywhere.
- Hover-revealed row actions on desktop must have a visible/always-on equivalent on touch (`@media (hover:none)`).

## Decisions needed

- DaisyUI components vs prototype hand-built controls: keep DaisyUI for inputs/buttons/toggles/tabs where the look can be matched with tokens; hand-build only what DaisyUI has no equivalent for (month picker, sheet, command palette, scrub charts, segmented with sliding pill).
- `lucide-react` vs the prototype's own path icons: keep `lucide-react` through `src/lib/icons.ts` (prototype icons are "Lucide-style"). Extend `ICONS` as pages are built.

## Token value diff (app `App.css` today → design)

Neutrals keep the same names; only values move. `base-100/200/300/content` (DaisyUI) follow `surface/page/line/ink`.

| Token | Light now → design | Dark now → design |
|---|---|---|
| `page` (base-200) | `#f8fafc` → `#F5F6F8` | `#0f172a` → `#0A1120` |
| `surface` (base-100) | `#ffffff` = | `#1e293b` → `#121B2D` |
| `surface-2` | `#f1f5f9` → `#F0F3F7` | `#273449` → `#1A2539` |
| `line` (base-300) | `#e2e8f0` → `#D8DFE8` | `#334155` → `#283650` |
| `line-soft` | `#eef2f7` → `#E6EBF1` | `#2a374a` → `#1F2B42` |
| `ink` (base-content) | `#1e293b` → `#0F172A` | `#e2e8f0` → `#E6EBF3` |
| `ink-soft` | `#475569` → `#3F4D61` | `#a8b4c6` → `#A9B5C7` |
| `ink-muted` | `#94a3b8` → `#5B6B80` (AA contrast) | `#8493a8` → `#8190A6` |
| `primary-soft` | `#ffeedd` → `#FFF0E3` | `#3b2412` → `#33200F` |
| `primary-soft-strong` | `#ffe0c2` → `#FFE1C7` | `#54301a` → `#4A2C13` |
| `primary-text` | `#b85000` → `#A84800` | `#ffa35c` = |
| `primary-ring` | `.32` → `.28` | `.4` = |
| `success` / soft | `#16a34a` → `#15803D` / `#dcfce7` = | `#22c55e` = / `#123524` → `#0F2C1F` |
| `warning` / text / soft | `#eab308` → `#B45309` / `#a16207` → `#92400E` / `#fef9c3` → `#FEF3C7` | `#eab308` = / `#facc15` = / `#3a3210` → `#30290F` |
| `error` / soft | `#dc2626` → `#C62828` / `#fee2e2` → `#FDE8E8` | `#ef4444` = / `#4a1d22` → `#3D181D` |
| `info` / soft | `#2563eb` → `#1D4ED8` / `#dbeafe` → `#E0EBFD` | `#3b82f6` = / `#172c4d` → `#132743` |

New tokens (both themes, names to be shortened when registered): `shadow-seg`, `shadow-fab`, `shadow-float`, `shadow-float-lg`, `shadow-hover`, `nav-shadow`, `scrim`, `scrim-soft`, `scrim-tour`. `glass` exists (`rgba` value differs slightly). Radius/type/ease already match.

**Biggest visible change:** light `ink-muted` darkens a lot (`#94a3b8` → `#5B6B80`) and dark surfaces go from slate-800/900 to a deeper navy.

**Admin impact (decided):** Admin keeps its own layout and pages but **inherits the new colours and shared components** (sidebar, header, tokens). No frozen copy of the old values. Only Admin-specific layout/structure is left alone.
