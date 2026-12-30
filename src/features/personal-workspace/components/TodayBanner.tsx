import { useState } from 'react'
import { Clock, X } from 'lucide-react'
import type { TimeEntryOut } from '@stafy/api/generated/endpoints/index.schemas'
import { useOpenEntryDialog } from '@stafy/features/personal-workspace/hooks/useOpenEntryDialog'
import { useCreateTimeEntry } from '@stafy/features/time-tracking/hooks/useMyTime'
import { fmtH, fmtRon } from '@stafy/utils/format'
import { hoursOf, payOf } from '@stafy/features/time-tracking/timeEntries'

interface TodayBannerProps {
  /** Newest entry of the user, from this or the previous month; undefined when there is none. */
  last: TimeEntryOut | undefined
  /** Activities that currently have a rate (id to hourly rate). */
  rates: Map<number, number>
  hasToday: boolean
}

const CLOSED_KEY = 'stafy-today-closed'

const time = new Intl.DateTimeFormat('ro-RO', { hour: '2-digit', minute: '2-digit' })

/** Nothing clocked today: offer to repeat the last entry (same activity and hours) in one click. The X hides it for the rest of the day. */
export function TodayBanner({ last, rates, hasToday }: TodayBannerProps) {
  const create = useCreateTimeEntry()
  const [closed, setClosed] = useState(() => localStorage.getItem(CLOSED_KEY) === new Date().toDateString())
  const openEntry = useOpenEntryDialog()
  const rate = last ? rates.get(last.activity.id) : undefined
  if (closed || hasToday || !last || rate === undefined) return null

  const start = new Date(last.time_start)
  const end = new Date(last.time_end)
  const day = new Date()
  const at = (t: Date, plus = 0) => new Date(day.getFullYear(), day.getMonth(), day.getDate() + plus, t.getHours(), t.getMinutes()).toISOString()
  // an overnight last entry (end clock time before start) ends the next day
  const overnight = end.getHours() * 60 + end.getMinutes() <= start.getHours() * 60 + start.getMinutes()
  const h = hoursOf(last)

  return (
    <div role="status" className="relative flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl bg-primary-soft py-2.5 pl-4 pr-10">
      <Clock aria-hidden="true" className="size-4 shrink-0 text-primary-text" />
      <span className="min-w-0 flex-1 basis-60 text-[13px] text-ink">
        <strong>Azi n-ai pontat încă.</strong>{' '}
        <span className="text-ink-soft">
          Repeți ultimul pontaj — {last.activity.activity_name} · {time.format(start)}–{time.format(end)} · {fmtH(h)} · {fmtRon(payOf(h, rate))}?
        </span>
      </span>
      <button type="button" className="btn btn-ghost btn-xs h-7 rounded-lg" onClick={openEntry}>
        Modifică
      </button>
      <button
        type="button"
        className="btn btn-primary btn-xs h-7 rounded-lg"
        disabled={create.isPending}
        onClick={() => create.mutate({ time_start: at(start), time_end: at(end, overnight ? 1 : 0), activity_id: last.activity.id })}
      >
        Adaugă pentru azi
      </button>
      <button
        type="button"
        aria-label="Închide"
        className="btn btn-circle btn-ghost btn-xs absolute right-2 top-2.5"
        onClick={() => {
          localStorage.setItem(CLOSED_KEY, new Date().toDateString())
          setClosed(true)
        }}
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    </div>
  )
}
