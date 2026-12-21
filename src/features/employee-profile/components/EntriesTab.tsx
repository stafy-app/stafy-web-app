import { RateOverrideTag } from '@stafy/components/ui/RateOverrideTag'
import { useMemo, useState } from 'react'
import type { TimeEntryOut } from '@stafy/api/generated/endpoints/index.schemas'
import { Empty } from '@stafy/components/ui/Empty'
import { Panel } from '@stafy/components/ui/Card'
import { ICONS } from '@stafy/lib/icons'
import { getActivityColor } from '@stafy/utils/activityColor'
import { useDeleteTimeEntry } from '@stafy/features/time-tracking/hooks/useMyTime'
import { HoursByDayCard } from '@stafy/features/dashboard/components/HoursByDayCard'
import type { FilledDay } from '@stafy/features/dashboard/utils'
import { EditEntryDialog } from '@stafy/features/employee-profile/components/EditEntryDialog'
import { hoursFmt, money2 } from '@stafy/utils/format'
import { daysInMonth, monthLabel } from '@stafy/utils/period'
import { dayOf, hoursOf } from '@stafy/features/time-tracking/timeEntries'
import { TD, TH } from '@stafy/components/ui/rows'

interface EntriesTabProps {
  entries: TimeEntryOut[]
  year: number
  month: number
  /** For the correction dialog's title. */
  firstName?: string | null
}

const date = new Intl.DateTimeFormat('ro-RO', { weekday: 'short', day: 'numeric', month: 'short' })
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const rateFmt = new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 2 })
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
const time = new Intl.DateTimeFormat('ro-RO', { hour: '2-digit', minute: '2-digit' })

export function EntriesTab({ entries, year, month, firstName }: EntriesTabProps) {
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
      <button type="button" title="Corectează" aria-label="Corectează pontajul" onClick={(ev) => { ev.stopPropagation(); setEditing(entry) }} className="btn btn-ghost btn-square btn-xs text-ink-muted">
        <ICONS.pencil className="size-3.5" />
      </button>
      <button type="button" title="Șterge" aria-label="Șterge pontajul" disabled={remove.isPending} onClick={(ev) => { ev.stopPropagation(); remove.mutate(entry.id) }} className="btn btn-ghost btn-square btn-xs text-ink-muted hover:text-error">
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
              <th className={`${TH} pl-5 pr-6`}>Data</th>
              <th className={TH}>Activitate</th>
              <th className={TH}>Interval</th>
              <th className={`${TH} text-right`}>Durată</th>
              <th className={`${TH} text-right`}>Tarif</th>
              <th className={`${TH} text-right`}>Sumă</th>
              <th className={`${TH} w-full pl-6`}>Notă</th>
              <th className={`${TH} w-px p-0`} />
            </tr>
          </thead>
          <tbody>
            {sorted.map((e) => (
              <tr
                key={e.id}
                tabIndex={0}
                onClick={() => setEditing(e)}
                onKeyDown={(ev) => ev.key === 'Enter' && ev.target === ev.currentTarget && setEditing(e)}
                className="row-hover group border-b border-line-soft outline-none last:border-0"
              >
                <td className={`${TD} whitespace-nowrap pl-5 pr-6 text-ink-soft`}>
                  {cap(date.format(new Date(e.time_start)))}
                  {e.edited_by_name && <div className="text-[11px] text-ink-muted">Modificat de {e.edited_by_name}</div>}
                </td>
                <td className={`${TD} whitespace-nowrap font-semibold`}>
                  <span className="inline-flex items-center gap-2.5">
                    <span aria-hidden="true" className="size-2 rounded-full" style={{ background: getActivityColor(e.activity.id) }} />
                    {e.activity.activity_name}
                  </span>
                </td>
                <td className={`${TD} whitespace-nowrap tabular-nums text-ink-soft`}>
                  {time.format(new Date(e.time_start))} – {time.format(new Date(e.time_end))}
                </td>
                <td className={`${TD} text-right font-semibold tabular-nums`}>{hoursFmt.format(hoursOf(e))}h</td>
                <td className={`${TD} whitespace-nowrap text-right tabular-nums text-ink-muted`}>
                  {rateFmt.format(parseFloat(e.rate_applied))} RON/h
                  {e.rate_overridden && (
                    <div className="mt-0.5">
                      <RateOverrideTag />
                    </div>
                  )}
                </td>
                <td className={`${TD} whitespace-nowrap text-right font-semibold tabular-nums`}>{money2.format(hoursOf(e) * parseFloat(e.rate_applied))} RON</td>
                <td className={`${TD} max-w-px truncate pl-6 text-ink-muted`}>{e.note || '—'}</td>
                <td className={`${TD} whitespace-nowrap pl-0 pr-3 text-right`}>
                  <span className="hover-reveal inline-flex group-focus-within:opacity-100 group-hover:opacity-100">{actions(e)}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>

      <EditEntryDialog entry={editing} firstName={firstName} onClose={() => setEditing(null)} />
    </div>
  )
}
