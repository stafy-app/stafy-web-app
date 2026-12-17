# Company pages

Prototype: `Dashboard.jsx`, `Team.jsx`, `Invitations.jsx`, `TeacherDetail.jsx`, `Reports.jsx`, `Settings.jsx`. The `*-Spec.md` files are older than these; where they disagree the JSX wins. Current app: `docs/modules/{dashboard,team,employee-profile,invitations,reports,settings}.md`.

Legend for **Data**: ✅ existing endpoint is enough · ⚠️ needs an addition (see `backend-impact.md`) · 🅿️ UI only.

## Acasă (`CoDashboard`)

Replaces `DashboardPage` (period bar + 4 KPIs + donut + top-5).

| Block | What it is | Data |
|---|---|---|
| Header | `MonthPicker small` in the top bar + "Invită" button (opens the invite dialog; toast with "Vezi" action) | 🅿️ |
| Cifre-cheie (2×2) | 4 scrub cards: **De plată (brut)** with cumulative curve + projection to month end, **Ore lucrate** with per-day bars, **Tarif mediu** (RON/h) with activity mix, **Angajați** with overlapping avatars (green ring = has clocked this month) | ⚠️ per-day series for the whole company; today's `GET /dashboard` gives totals + per-activity distribution + top employees |
| Necesită atenție | List of things blocking work: active employees **without any rate** ("Fără tarif · nu poate ponta" → employee page) and **invitations with no answer** (→ Invitații tab). Count + one row per item, empty state "Toți au tarife…" | ⚠️ derivable from roster (rate count per member) + invitations list; confirm `useTeamMembers` exposes "has rates" |
| Ore pe zi | Stacked bars per day by activity, `Segmented2` Săptămână / Lună with week arrows; legend `CoLegend` (activity · hours · %) that filters the chart on hover | ⚠️ per-day × activity |
| Evoluție | Line chart 6 / 12 months, metric `Brut` / `Ore`, click a point → jumps to that month | ✅ `monthly-history` is per employee; company-wide needs ⚠️ (or aggregate N calls — don't) |
| Programul echipei | Heatmap weekday × hour, hover shows hours pooled in that cell | ⚠️ needs entry start/stop distribution for the company |
| Echipa | Table (avatar, hours, mix bar `CoMix`, Δ, estimated pay) → row opens employee; phone = `CoTeamList` rows | ✅ `useTeamMembers` |

Dropped from today: `PeriodBar`, `ActivityDonut`, `TopEmployeesTable` (top-5 becomes the whole team table). `ActivityDonut`'s role is taken by `KpiMix` + stacked bars + legend.

Phone: month picker is a full-width `block` bar with swipe; same sections stacked; "Echipa" becomes list rows.

## Echipă + Invitații (`CoTeam`)

One page, two `CoTabs`: **Angajați | Invitații**. Replaces `TeamPage` card grid and the `/invitations` page.

- **Angajați**: search, role filter (Angajat / Manager), dense table with row actions on hover, CSV export (icon button), "Invită angajat" opens a **centred dialog** (not a route). Phone: list rows, "+" in the header.
- **Invitații**: search, status filter with counts (În așteptare / Acceptate / Expirate), table; **click a row → `InvitationDetails`** (sent by, sent/resent, expires = send + 7 days, answered, resend, cancel, link to the employee once accepted). Cancel = toast with **Undo**. Resend refreshes the expiry.
- Existing app already has invite, resend, cancel, status — the new parts are the tab merge, the details panel and the filters. Verify the invitation-list response has `sent_by`, `resent_at`, `answered_at` (the prototype shows them) → ⚠️ if not.
- The summary tiles (3 coloured counters) from `Invitations-Spec.md` are gone; counts live in the filter.

## Angajat (`CoPerson`, route `/team/$employeeId`)

Employee page (`features/employee-profile`), built as below:

- Header: breadcrumb "Echipă › Nume" **in the top bar** with `MonthPicker` and `⋯` on its right (period is **page-level**, shared by all tabs); below, a compact identity line (avatar, name, "email · în firmă din {date}") with **no card**. `⋯` menu (`PersonMenu`): Editează profil, Tarife (jumps to tab), Exportă pontajele (CSV), Suspendă temporar (toast with Undo), Scoate din echipă (owner only — toast otherwise explains). Existing endpoints: suspend / reactivate / remove-from-company ✅ (job title no longer shown). "Trimite mesaj (email)" in `Functionalitati-Manager.md` is **not** in the JSX menu; ignore it.
- Key figures (4 cards): De plată, Ore lucrate, Zile lucrate (day squares), Tarif mediu; each card links to a tab ("Vezi pontajele" / "Vezi tarifele" / "Vezi evoluția").
- Tabs with counts: **Pontaje** (per-day stacked chart + table with correct/delete, correction dialog → toast "apare în Audit"), **Tarife** (table: activity → rate, hours, estimate; explanation in an "i": employee sees the rate but cannot change it, changes apply forward; **rate history** per activity in the detail), **Istoric** (evolution chart 6/12 months + per-month table; click a month → Pontaje for it).
- Rate history ("cât a crescut") → ⚠️ no history table exists today (single current rate on `hourly_rates`, `rate_applied` on entries). See `backend-impact.md`.

## Rapoarte (`CoReports`)

Same two-column editor + live A4 preview, restyled:

- Header: month + **Descarcă PDF**. Left panel: one panel with `PersonPicker` (compact field showing name + month hours, with **up/down chevrons** to step to the previous/next person and "1 din 4 angajați" under it; click opens a searchable list — scales to 50 people), then options (`RSwitch`: include entries list), bonus (large money input, quick +100/+250/+500, reason, "Șterge").
- Preview: A4 doc always light; on phone it is scaled to fit and opens a **full-screen viewer** with zoom (buttons + double tap), scroll and download (`RFullView`).
- **"Toată echipa" mode (`TeamDoc`)** exists in the prototype but is **hidden** (`mode = "person"`). Do not build; keep in the doc as a possible later stage.
- "Trimite pe email" from the older spec is not in the JSX. Not built today either.
- Existing `ReportDocument` (`@react-pdf`) stays the single source for preview + download.

## Setări + Audit (`CoSettings`, `CoAudit`)

- Desktop: `ScrollSettings` — **all sections on one scrolling page in a centred ~770 px column**, a sticky tab strip that tracks the current section and jumps to the chosen one (replaces the local-state `SettingsNav` + single card). Sections: **Cont** (Date personale: first/last name, email read-only; Temă as 3 preview tiles; rows Spațiu → "Treci la Personal", Aplicație → "Instalează", Sesiune → email · version · Deconectează-te), **Companie** (details + danger "Șterge compania"), **Activități** (rows: colour dot, name, usage "2 angajați" / "Nefolosită"; inline rename; add row at the bottom; **delete only when unused**), **Securitate** (password, danger "Șterge contul"). **Abonament** is not in the design: it stays (owner/manager) as an extra section after Companie; Job titles are dropped.
- Explanations in an "i" (`TitleI`), not under fields. Cards have more air (`SCard`).
- **Audit is its own page** on desktop (sidebar item): search by person/details, action filter, from/to dates, matches highlighted in the table. On phone it is a Settings section.
- Phone (screenshot): profile header (avatar, name, email), "Treci la Personal" card, groups **Companie** (name, oraș, adresă), **Echipă** (Activități with count, Audit "Jurnal de acțiuni"), **Cont**, **Aspect** (segmented Luminos/Întunecat/Sistem), **Aplicație** (install), **Securitate** (reset-link, red "Șterge contul", red "Șterge compania"), red Deconectează-te, version line; editing a row opens a `Sheet`. Bottom nav: Acasă · Echipă · Rapoarte · Setări (no "+").
- Confirmations: "Șterge compania/contul" = dialog. Unsaved-changes indicator from the old spec is not in the JSX.

## Decisions

1. **Decided:** Subscription stays in Setări (owner/manager), restyled in the new card language, placed after Companie. In the personal shell Abonament also stays in Setări/Profil for a user not allocated to any company (own-company user with no team). Job titles section is removed.
2. **Decided:** an activity is "used" when it has at least one time entry or at least one rate; the count is the distinct people with an entry or a rate. Delete is allowed only at zero and is audited (needs `usage_count` on `ActivityOut` and a company `DELETE /activities/{id}`).
3. **Decided:** Audit search runs in the browser over the loaded rows (page size 200 while searching); the backend has no text search because details are formatted client-side.
4. **Deferred to the very end of the redesign (decided, not built):** "Șterge compania" and "Șterge contul" (retention of payroll data, GDPR erasure, Firebase accounts are never deleted by the backend; see `backend-impact.md` B6) and the "Instalează aplicația" row (PWA install, stage 7). Until then the danger zones and the install row are not shown.
