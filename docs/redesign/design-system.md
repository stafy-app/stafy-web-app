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

Admin check: it re-points `--color-ink-muted` locally and shares the theme. Any value change above must be eyeballed in `/admin/*` in both themes.

## Glass (`.stafy-glass`)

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
| Motion helpers | `AnimateIn`, `Stagger`, `CountUp`, `DrawPath`. CSS-first (keyframes + `animation-delay`); `CountUp` only where numbers are the hero. Everything gated by `prefers-reduced-motion`. |

## Cross-cutting UI rules (from README + JSX comments)

- Mobile list rows 60 px (`.stafy-mrow`), menu rows 52 px; touch targets ≥ 44 px; inputs 16 px (no iOS zoom).
- Company and Personal each have a desktop and a phone layout; do not assume one responsive layout fits (prototype keeps separate phone variants for lists, headers, nav, settings).
- Destructive confirmations are a dialog; reversible actions are a toast with Undo.
- `prefers-reduced-motion` and `prefers-reduced-transparency` are honoured everywhere.
- Hover-revealed row actions on desktop must have a visible/always-on equivalent on touch (`@media (hover:none)`).

## Decisions needed

- DaisyUI components vs prototype hand-built controls: keep DaisyUI for inputs/buttons/toggles/tabs where the look can be matched with tokens; hand-build only what DaisyUI has no equivalent for (month picker, sheet, command palette, scrub charts, segmented with sliding pill).
- `lucide-react` vs the prototype's own path icons: keep `lucide-react` through `src/lib/icons.ts` (prototype icons are "Lucide-style"). Extend `ICONS` as pages are built.
