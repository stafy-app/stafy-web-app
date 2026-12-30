import { RateOverrideTag } from '@stafy/components/ui/RateOverrideTag'
import type { TimeEntryOut } from '@stafy/api/generated/endpoints/index.schemas'
import { getActivityColor } from '@stafy/utils/activityColor'
import { fmtH, fmtRon } from '@stafy/utils/format'
import { hoursOf, payOf } from '@stafy/features/time-tracking/timeEntries'
import { TD, TH } from '@stafy/components/ui/rows'

interface RecentEntriesProps {
  entries: TimeEntryOut[]
  limit?: number
}

const date = new Intl.DateTimeFormat('ro-RO', { weekday: 'short', day: 'numeric', month: 'short' })
const time = new Intl.DateTimeFormat('ro-RO', { hour: '2-digit', minute: '2-digit' })

/** The latest entries, newest first: a table from `md` up, a list on phones. */
export function RecentEntries({ entries, limit = 8 }: RecentEntriesProps) {
  const rows = [...entries].sort((a, b) => b.time_start.localeCompare(a.time_start)).slice(0, limit)
  const range = (e: TimeEntryOut) => `${time.format(new Date(e.time_start))}–${time.format(new Date(e.time_end))}`
  const pay = (e: TimeEntryOut) => fmtRon(payOf(hoursOf(e), parseFloat(e.rate_applied)))
  return (
    <>
      <ul className="m-0 list-none p-0 md:hidden">
        {rows.map((e, i) => (
          <li key={e.id} className={`flex items-center gap-3 px-4 py-3 ${i ? 'border-t border-line-soft' : ''}`}>
            <span className="size-2 shrink-0 rounded-full" style={{ background: getActivityColor(e.activity.id) }} />
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-semibold text-ink">{date.format(new Date(e.time_start))}</span>
              <span className="block truncate text-xs text-ink-muted">
                {e.activity.activity_name} · {range(e)}
              </span>
              {e.rate_overridden && (
                <span className="mt-0.5 block">
                  <RateOverrideTag />
                </span>
              )}
            </span>
            <span className="text-right text-[13px] tabular-nums text-ink">
              {fmtH(hoursOf(e))}
              <span className="block text-xs text-ink-muted">{pay(e)}</span>
            </span>
          </li>
        ))}
      </ul>
      <table className="hidden w-full border-collapse md:table">
        <thead>
          <tr className="border-b border-line-soft">
            <th className={`${TH} pl-5`}>Data</th>
            <th className={TH}>Activitate</th>
            <th className={TH}>Interval</th>
            <th className={`${TH} text-right`}>Durată</th>
            <th className={`${TH} text-right`}>Sumă brută</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((e) => (
            <tr key={e.id} className="item-in border-b border-line-soft last:border-0">
              <td className={`${TD} pl-5 text-ink-soft`}>{date.format(new Date(e.time_start))}</td>
              <td className={TD}>
                <span className="inline-flex items-center gap-2">
                  <span className="size-2 rounded-full" style={{ background: getActivityColor(e.activity.id) }} />
                  {e.activity.activity_name}
                  {e.rate_overridden && <RateOverrideTag />}
                </span>
              </td>
              <td className={`${TD} tabular-nums text-ink-soft`}>{range(e)}</td>
              <td className={`${TD} text-right tabular-nums`}>{fmtH(hoursOf(e))}</td>
              <td className={`${TD} text-right font-semibold tabular-nums`}>{pay(e)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
