import type { Scrub } from '@stafy/components/kpi/KpiParts'
import { dayLabel } from '@stafy/utils/period'

/** Cumulative gross over a month from per-day figures: the curve to `today`, plus a straight-line projection to month end. */
export function payCurve(daily: number[], today: number, isCurrent: boolean) {
  const total = daily.length
  const cumulative: number[] = []
  for (const g of daily) cumulative.push((cumulative.at(-1) ?? 0) + g)
  const last = Math.min(today, total) - 1
  const gross = cumulative[last] ?? 0
  const projected = isCurrent && gross > 0 && today < total ? Math.round((gross / today) * total) : 0
  const valueAt = (i: number) => (i <= last ? cumulative[i] : gross + ((projected - gross) * (i - last)) / (total - 1 - last))
  return { total, cumulative, last, gross, projected, valueAt, today, isCurrent }
}
export type PayCurve = ReturnType<typeof payCurve>

/** What the card shows while the pointer is on day `hi` (index); null off the curve. */
export function payScrub(curve: PayCurve, hi: number | null, year: number, month: number): Scrub | null {
  if (hi === null || (hi > curve.last && !curve.projected)) return null
  return { value: curve.valueAt(hi), unit: 'RON', caption: `${dayLabel(year, month, hi + 1)} · ${hi <= curve.last ? 'cumulat' : 'estimat'}` }
}
