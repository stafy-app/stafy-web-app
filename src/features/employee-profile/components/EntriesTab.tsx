import { useMemo, useState } from 'react'
import type { TimeEntryOut } from '@stafy/api/generated/endpoints/index.schemas'
import { Empty } from '@stafy/components/ui/Empty'
import { Panel } from '@stafy/components/ui/Card'
import { ICONS } from '@stafy/lib/icons'
import { getActivityColor } from '@stafy/utils/activityColor'
import { useDeleteTimeEntry } from '@stafy/hooks/useMyTime'
import { HoursByDayCard } from '@stafy/features/dashboard/components/HoursByDayCard'
import type { FilledDay } from '@stafy/features/dashboard/utils'
import { EditEntryDialog } from '@stafy/features/employee-profile/components/EditEntryDialog'
import { hoursFmt, money2 } from '@stafy/utils/format'
import { daysInMonth, monthLabel } from '@stafy/utils/period'
import { dayOf, hoursOf } from '@stafy/utils/timeEntries'

interface EntriesTabProps {
  entries: TimeEntryOut[]
  year: number
  month: number
}

const TH = 'h-9 px-3 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted'
const TD = 'h-12 px-3 text-[13px]'
const date = new Intl.DateTimeFormat('ro-RO', { weekday: 'short', day: 'numeric', month: 'short' })
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
const time = new Intl.DateTimeFormat('ro-RO', { hour: '2-digit', minute: '2-digit' })

export function EntriesTab({ entries, year, month }: EntriesTabProps) {
  const [editing, setEditing] = useState<TimeEntryOut | null>(null)
  const remove = useDeleteTimeEntry()

  const days = useMemo<FilledDay[]>(() => {
    const rows: FilledDay[] = Array.from({ length: daysInMonth(year, month) }, (_, i) => ({ day: i + 1, hours: 0, gross: 0, activities: [] }))
    for (const e of entries) {
      const row = rows[dayOf(e) - 1]
      const h = hoursOf(e)
      const g = h * parseFloat(e.rate_applied)
      row.hours += h
      row.gross += g
      const slot = row.activities.find((a) => a.activity_id === e.activity.id)
      if (slot) {
        slot.hours += h
        slot.gross = String(parseFloat(slot.gross) + g)
      } else row.activities.push({ activity_id: e.activity.id, activity_name: e.activity.activity_name, hours: h, gross: String(g) })
    }
    return rows
  }, [entries, year, month])
  const byActivity: Record<number, number> = {}
  for (const e of entries) byActivity[e.activity.id] = (byActivity[e.activity.id] ?? 0) + hoursOf(e)
  const now = new Date()
  const isCurrentMonth = now.getFullYear() === year && now.getMonth() + 1 === month
  const monthName = monthLabel(year, month)

  if (entries.length === 0) return <Empty text="Niciun pontaj în luna aceasta" sub="Alege altă lună sau așteaptă primele pontaje." />

  const sorted = [...entries].sort((a, b) => b.time_start.localeCompare(a.time_start))
  const actions = (entry: TimeEntryOut) => (
    <span className="flex items-center justify-end gap-1">
      <button type="button" title="Corectează" aria-label="Corectează pontajul" onClick={() => setEditing(entry)} className="btn btn-ghost btn-square btn-xs text-ink-muted">
        <ICONS.pencil className="size-3.5" />
      </button>
      <button type="button" title="Șterge" aria-label="Șterge pontajul" disabled={remove.isPending} onClick={() => remove.mutate(entry.id)} className="btn btn-ghost btn-square btn-xs text-ink-muted">
        <ICONS.trash className="size-3.5" />
      </button>
    </span>
  )

  return (
    <div className="flex flex-col gap-4">
      <HoursByDayCard days={days} year={year} month={month} isCurrent={isCurrentMonth} scope="" />

      <Panel title="Pontaje" sub={`${monthName} · ${plural(entries.length, 'pontaj', 'pontaje')}`} flush>
        <ul className="m-0 list-none p-0 md:hidden">
          {sorted.map((e, i) => (
            <li key={e.id} className={`flex items-center gap-3 px-4 py-3 ${i ? 'border-t border-line-soft' : ''}`}>
              <span className="size-2 shrink-0 rounded-full" style={{ background: getActivityColor(e.activity.id) }} />
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-semibold text-ink">{date.format(new Date(e.time_start))}</span>
                <span className="block truncate text-xs text-ink-muted">
                  {e.activity.activity_name} · {time.format(new Date(e.time_start))}–{time.format(new Date(e.time_end))}{e.note && ` · ${e.note}`}
                </span>
              </span>
              <span className="text-right text-[13px] tabular-nums text-ink">
                {hoursFmt.format(hoursOf(e))}h
                <span className="block text-xs text-ink-muted">{money2.format(hoursOf(e) * parseFloat(e.rate_applied))} RON</span>
              </span>
              {actions(e)}
            </li>
          ))}
        </ul>
        <table className="hidden w-full border-collapse md:table">
          <thead>
            <tr className="border-b border-line-soft">
              <th className={TH}>Data</th>
              <th className={TH}>Activitate</th>
              <th className={TH}>Interval</th>
              <th className={`${TH} text-right`}>Durată</th>
              <th className={`${TH} text-right`}>Tarif brut</th>
              <th className={`${TH} text-right`}>Sumă brută</th>
              <th className={TH}>Notă</th>
              <th className={TH} />
            </tr>
          </thead>
          <tbody>
            {sorted.map((e) => (
              <tr key={e.id} className="border-b border-line-soft last:border-0">
                <td className={TD}>
                  {date.format(new Date(e.time_start))}
                  {e.edited_by_name && <div className="text-[11px] text-ink-muted">Modificat de {e.edited_by_name}</div>}
                </td>
                <td className={TD}>
                  <span className="inline-flex items-center gap-2">
                    <span className="size-2 rounded-full" style={{ background: getActivityColor(e.activity.id) }} />
                    <span className="font-semibold">{e.activity.activity_name}</span>
                  </span>
                </td>
                <td className={`${TD} tabular-nums text-ink-soft`}>
                  {time.format(new Date(e.time_start))}–{time.format(new Date(e.time_end))}
                </td>
                <td className={`${TD} text-right tabular-nums`}>{hoursFmt.format(hoursOf(e))}h</td>
                <td className={`${TD} text-right tabular-nums text-ink-muted`}>{money2.format(parseFloat(e.rate_applied))} RON/h</td>
                <td className={`${TD} text-right font-semibold tabular-nums`}>{money2.format(hoursOf(e) * parseFloat(e.rate_applied))} RON</td>
                <td className={`${TD} max-w-[260px] truncate text-ink-soft`}>{e.note || <span className="text-ink-muted">—</span>}</td>
                <td className={`${TD} w-24`}>{actions(e)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>

      <EditEntryDialog entry={editing} onClose={() => setEditing(null)} />
    </div>
  )
}
