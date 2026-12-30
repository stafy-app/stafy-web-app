export interface Span {
  time_start: string
  time_end: string
}

export const hoursOf = (e: Span) => (new Date(e.time_end).getTime() - new Date(e.time_start).getTime()) / 3_600_000

/** One entry's pay rounded to 2 decimals like the backend (`entry_gross`), so sums match the report.
 *  Integer bani x ms keeps a half-ban tie exact. */
export const payOf = (hours: number, rate: number) => Math.round((Math.round(rate * 100) * Math.round(hours * 3_600_000)) / 3_600_000) / 100

/** Browser-local day of month of an entry's start. */
export const dayOf = (e: Span) => new Date(e.time_start).getDate()

interface PricedEntry extends Span {
  rate_applied: string
  activity: { id: number; activity_name: string }
}

/** One month's entries folded into per-day series (index 0 = day 1) and per-activity totals. */
export function dailyTotals(entries: PricedEntry[], daysTotal: number) {
  const hoursByDay = Array<number>(daysTotal).fill(0)
  const grossByDay = Array<number>(daysTotal).fill(0)
  const byActivity = new Map<number, { hours: number; gross: number; name: string }>()
  let gross = 0
  let hours = 0
  for (const e of entries) {
    const h = hoursOf(e)
    const g = payOf(h, parseFloat(e.rate_applied))
    const day = dayOf(e) - 1
    hoursByDay[day] += h
    grossByDay[day] += g
    gross += g
    hours += h
    const slot = byActivity.get(e.activity.id) ?? { hours: 0, gross: 0, name: e.activity.activity_name }
    slot.hours += h
    slot.gross += g
    byActivity.set(e.activity.id, slot)
  }
  return { hoursByDay, grossByDay, byActivity: [...byActivity], gross, hours }
}
