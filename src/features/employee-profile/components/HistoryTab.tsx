import { useMemo } from 'react'
import { Empty } from '@stafy/components/ui/Empty'
import { MonthlyTrendCard } from '@stafy/components/kpi/MonthlyTrendCard'
import { ListSkeleton } from '@stafy/components/ui/Skeleton'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'
import { getErrorMessage } from '@stafy/services/apiErrors'
import { useEmployeeMonthlyHistory } from '@stafy/hooks/useEmployeeMonthlyHistory'
import { monthLabel, type Period } from '@stafy/utils/period'
import { hoursFmt, money0 } from '@stafy/utils/format'
import { trendRows } from '@stafy/utils/monthlyTrend'
import { CARD } from '@stafy/components/ui/Card'

interface HistoryTabProps {
  employeeId: number
  onOpenMonth: (period: Period) => void
}

const TH = 'h-9 px-3 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted'
const TD = 'h-12 px-3 text-[13px] tabular-nums'

export function HistoryTab({ employeeId, onOpenMonth }: HistoryTabProps) {
  const query = useEmployeeMonthlyHistory(employeeId, 12)
  const rows = useMemo(() => trendRows(query.data?.data), [query.data])

  if (query.isLoading) return <ListSkeleton label="Se încarcă istoricul…" rows={6} />
  if (query.isError && !query.data)
    return <QueryFeedback kind="error" message={getErrorMessage(query.error, 'Nu am putut încărca istoricul.')} onRetry={() => void query.refetch()} isRetrying={query.isFetching} />
  if (rows.every((r) => r.total_hours === 0)) return <Empty text="Nicio lună lucrată încă" />

  return (
    <div className="flex flex-col gap-4">
      <MonthlyTrendCard rows={rows} />

      <section className={`${CARD} overflow-x-auto`}>
        <table className="w-full min-w-[460px] border-collapse">
          <thead>
            <tr className="border-b border-line-soft">
              <th className={TH}>Lună</th>
              <th className={`${TH} text-right`}>Zile</th>
              <th className={`${TH} text-right`}>Ore</th>
              <th className={`${TH} text-right`}>Tarif mediu</th>
              <th className={`${TH} text-right`}>De plată brut</th>
            </tr>
          </thead>
          <tbody>
            {[...rows].reverse().map((r) => (
              <tr key={`${r.year}-${r.month}`} onClick={() => onOpenMonth({ year: r.year, month: r.month })} className="row-hover border-b border-line-soft last:border-0">
                <td className={`${TD} font-semibold`}>{monthLabel(r.year, r.month)}</td>
                <td className={`${TD} text-right`}>{r.days_worked}</td>
                <td className={`${TD} text-right`}>{hoursFmt.format(r.total_hours)}h</td>
                <td className={`${TD} text-right text-ink-muted`}>{r.avg ? `${hoursFmt.format(r.avg)} RON/h` : '—'}</td>
                <td className={`${TD} text-right font-semibold`}>{money0.format(r.gross)} RON</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}
