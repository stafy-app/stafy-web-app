import type { CompanyDayOut } from '@stafy/api/generated/endpoints/index.schemas'
import { daysInMonth } from '@stafy/utils/period'

const isoDay = (year: number, month: number, day: number) =>
  `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`

/** One entry per calendar day of the month (empty days included), from the days the backend returns. */
export function fillDays(year: number, month: number, days: CompanyDayOut[]) {
  const byDay = new Map(days.map((d) => [d.day, d]))
  return Array.from({ length: daysInMonth(year, month) }, (_, i) => {
    const day = i + 1
    const found = byDay.get(isoDay(year, month, day))
    return { day, hours: found?.hours ?? 0, gross: parseFloat(found?.gross ?? '0'), activities: found?.activities ?? [] }
  })
}
export type FilledDay = ReturnType<typeof fillDays>[number]
