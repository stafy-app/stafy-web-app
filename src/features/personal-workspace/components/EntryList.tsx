import { RateOverrideTag } from '@stafy/components/ui/RateOverrideTag'
import { Pencil, Trash2 } from 'lucide-react'
import { useMemo } from 'react'
import type { TimeEntryOut } from '@stafy/api/generated/endpoints/index.schemas'
import { useDeleteTimeEntry } from '@stafy/features/time-tracking/hooks/useMyTime'
import { getActivityColor } from '@stafy/utils/activityColor'
import { fmtH, fmtRon } from '@stafy/utils/format'
import { hoursOf, payOf } from '@stafy/features/time-tracking/timeEntries'

interface EntryListProps {
  entries: TimeEntryOut[]
  onOpen: (entry: TimeEntryOut) => void
  /** Desktop hover action; the delete one shows the undo toast. */
  onEdit: (entry: TimeEntryOut) => void
}

const dayFmt = new Intl.DateTimeFormat('ro-RO', { weekday: 'long', day: 'numeric', month: 'long' })
const time = new Intl.DateTimeFormat('ro-RO', { hour: '2-digit', minute: '2-digit' })
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const dayKey = (e: TimeEntryOut) => {
  const d = new Date(e.time_start)
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}
const pay = (e: TimeEntryOut) => payOf(hoursOf(e), parseFloat(e.rate_applied))

/** The month's entries, newest day first, each day with its total; a row opens the entry's detail. */
export function EntryList({ entries, onOpen, onEdit }: EntryListProps) {
  const remove = useDeleteTimeEntry()
  const days = useMemo(() => {
    const groups = new Map<string, TimeEntryOut[]>()
    for (const e of [...entries].sort((a, b) => b.time_start.localeCompare(a.time_start))) {
      groups.set(dayKey(e), [...(groups.get(dayKey(e)) ?? []), e])
    }
    return [...groups.values()]
  }, [entries])

  return (
    <div>
      {days.map((rows) => (
        <section key={dayKey(rows[0])} aria-label={cap(dayFmt.format(new Date(rows[0].time_start)))}>
          <header className="flex items-baseline justify-between gap-3 border-t border-line-soft bg-surface-2/50 px-4 py-2 text-xs md:px-5">
            <span className="font-semibold text-ink-soft">{cap(dayFmt.format(new Date(rows[0].time_start)))}</span>
            <span className="tabular-nums text-ink-muted">
              {fmtH(rows.reduce((t, e) => t + hoursOf(e), 0))} · {fmtRon(rows.reduce((t, e) => t + pay(e), 0))}
            </span>
          </header>
          <ul className="m-0 list-none p-0">
            {rows.map((e) => (
              <li key={e.id} className="item-in row-hover group flex items-center border-t border-line-soft first:border-t-0">
                <button type="button" onClick={() => onOpen(e)} className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 text-left md:px-5">
                  <span className="size-2 shrink-0 rounded-full" style={{ background: getActivityColor(e.activity.id) }} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-[13px] font-semibold text-ink">{e.activity.activity_name}</span>
                      {e.rate_overridden && <RateOverrideTag />}
                    </span>
                    <span className="block truncate text-xs text-ink-muted">
                      {time.format(new Date(e.time_start))}–{time.format(new Date(e.time_end))}
                      {e.note && ` · ${e.note}`}
                    </span>
                  </span>
                  <span className="text-right text-[13px] tabular-nums text-ink">
                    {fmtH(hoursOf(e))}
                    <span className="block text-xs text-ink-muted">{fmtRon(pay(e))}</span>
                  </span>
                </button>
                <span className="mr-3 hidden gap-0.5 opacity-0 transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100 md:flex">
                  <button type="button" aria-label={`Editează pontajul ${e.activity.activity_name} ${time.format(new Date(e.time_start))}`} onClick={() => onEdit(e)} className="flex size-8 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-2 hover:text-ink">
                    <Pencil aria-hidden="true" className="size-4" />
                  </button>
                  <button type="button" aria-label={`Șterge pontajul ${e.activity.activity_name} ${time.format(new Date(e.time_start))}`} disabled={remove.isPending} onClick={() => remove.mutate(e.id)} className="flex size-8 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-2 hover:text-error">
                    <Trash2 aria-hidden="true" className="size-4" />
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
