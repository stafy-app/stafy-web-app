import { Clock } from 'lucide-react'
import { Empty } from '@stafy/components/ui/Empty'
import { getActivityColor } from '@stafy/utils/activityColor'
import { fmtH, fmtRon } from '@stafy/utils/format'

interface ByActivityTableProps {
  /** `[activityId, totals]` pairs of the month. */
  rows: [number, { hours: number; gross: number; name: string }][]
}

/** Hours per activity with an inline share bar, a total underneath. */
export function ByActivityTable({ rows }: ByActivityTableProps) {
  if (rows.length === 0) return <Empty icon={Clock} text="Nicio oră pontată luna aceasta" />
  const sorted = [...rows].sort((a, b) => b[1].hours - a[1].hours)
  const hours = sorted.reduce((t, [, v]) => t + v.hours, 0)
  const gross = sorted.reduce((t, [, v]) => t + v.gross, 0)
  return (
    <div className="flex h-full flex-col">
      <ul className="m-0 list-none p-0">
        {sorted.map(([id, v]) => (
          <li key={id} className="grid grid-cols-[1fr_auto_44px] items-center gap-x-3 px-5 py-2.5 text-[13px]">
            <span className="min-w-0">
              <span className="flex items-center gap-2.5 font-semibold text-ink">
                <span className="size-2 shrink-0 rounded-full" style={{ background: getActivityColor(id) }} />
                <span className="truncate">{v.name}</span>
              </span>
              <span aria-hidden="true" className="mt-1.5 block h-1 rounded-full bg-line-soft">
                <span className="grow-x block h-full rounded-full" style={{ width: `${(v.hours / hours) * 100}%`, background: getActivityColor(id) }} />
              </span>
            </span>
            <span className="text-right font-semibold tabular-nums">{fmtH(v.hours)}</span>
            <span className="text-right tabular-nums text-ink-muted">{Math.round((v.hours / hours) * 100)}%</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto flex justify-between px-5 py-3.5 text-[13px] tabular-nums text-ink-muted">
        <span>Total</span>
        <span>
          <strong className="text-ink">{fmtH(hours)}</strong> · {fmtRon(gross)}
        </span>
      </div>
    </div>
  )
}
