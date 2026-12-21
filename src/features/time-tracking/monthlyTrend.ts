import type { EmployeeMonthlyHistoryEntryOut } from '@stafy/api/generated/endpoints/index.schemas'
import { monthShort } from '@stafy/utils/period'

/** One month of the trend: gross includes the month's bonus, `avg` is gross rate per hour. */
export interface TrendRow extends EmployeeMonthlyHistoryEntryOut {
  gross: number
  avg: number
  label: string
}

/** Months oldest first, with the figures the trend chart and table show. */
export function trendRows(data: EmployeeMonthlyHistoryEntryOut[] | undefined): TrendRow[] {
  return [...(data ?? [])]
    .sort((a, b) => a.year * 12 + a.month - (b.year * 12 + b.month))
    .map((r) => ({
      ...r,
      gross: parseFloat(r.estimated_gross) + parseFloat(r.bonus_amount ?? '0'),
      avg: r.total_hours ? parseFloat(r.estimated_gross) / r.total_hours : 0,
      label: monthShort(r.year, r.month),
    }))
}
