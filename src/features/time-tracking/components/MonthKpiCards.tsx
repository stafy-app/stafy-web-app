import { useMemo } from 'react'
import type { TeamMemberOut, TimeEntryOut } from '@stafy/api/generated/endpoints/index.schemas'
import { DaysKpi, HoursKpi, PayKpi, RateKpi } from '@stafy/components/kpi/KpiParts'
import { hoursFmt } from '@stafy/utils/format'
import { daysInMonth, getCurrentPeriod, weekdaysIn } from '@stafy/utils/period'
import { dailyTotals } from '@stafy/features/time-tracking/timeEntries'

interface KpiCardsProps {
  summary: TeamMemberOut
  entries: TimeEntryOut[]
  ratesCount: number
  year: number
  month: number
  onOpen: (tab: 'entries' | 'rates') => void
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** Four figures of the selected month, all derived from the month's entries. */
export function MonthKpiCards({ summary, entries, ratesCount, year, month, onOpen }: KpiCardsProps) {
  const total = daysInMonth(year, month)
  const now = getCurrentPeriod()
  const isCurrent = now.year === year && now.month === month
  const today = isCurrent ? new Date().getDate() : total

  const derived = useMemo(() => dailyTotals(entries, total), [entries, total])

  const worked = derived.hoursByDay.filter((h) => h > 0).length
  const elapsed = weekdaysIn(year, month, today)
  const avgRate = derived.hours ? Math.round(derived.gross / derived.hours) : 0

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <PayKpi pay={parseFloat(summary.estimated_gross)} daily={derived.grossByDay} today={today} isCurrent={isCurrent} year={year} month={month} onClick={() => onOpen('entries')} />
      <HoursKpi
        hours={summary.total_hours}
        daily={derived.hoursByDay}
        year={year}
        month={month}
        delta={summary.delta_vs_previous_month}
        foot={worked ? `în medie ${hoursFmt.format(derived.hours / worked)}h pe zi lucrată` : 'Nicio oră pontată'}
        onClick={() => onOpen('entries')}
      />
      <DaysKpi
        daily={derived.hoursByDay}
        today={today}
        year={year}
        month={month}
        foot={`din ${plural(elapsed, 'zi lucrătoare', 'zile lucrătoare')} până acum`}
        onClick={() => onOpen('entries')}
      />
      <RateKpi
        avg={avgRate}
        mix={derived.byActivity.map(([id, a]) => ({ id, ...a }))}
        foot={ratesCount ? plural(ratesCount, 'tarif activ', 'tarife active') : 'Fără tarife'}
        onClick={() => onOpen('rates')}
      />
    </div>
  )
}
