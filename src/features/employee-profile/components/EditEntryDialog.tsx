import { useState } from 'react'
import { CalendarDays } from 'lucide-react'
import type { TimeEntryOut } from '@stafy/api/generated/endpoints/index.schemas'
import { EntryTotal } from '@stafy/components/ui/EntryTotal'
import { Field, INPUT } from '@stafy/components/ui/Field'
import { InfoTip } from '@stafy/components/ui/InfoTip'
import { Sheet } from '@stafy/components/ui/Sheet'
import { useUpdateTimeEntry } from '@stafy/features/time-tracking/hooks/useMyTime'
import { getActivityColor } from '@stafy/utils/activityColor'
import { money2 } from '@stafy/utils/format'
import { hoursOf, payOf } from '@stafy/features/time-tracking/timeEntries'

interface EditEntryDialogProps {
  entry: TimeEntryOut | null
  /** First name of the employee, for the title and the hint. */
  firstName?: string | null
  onClose: () => void
}

const pad = (n: number) => String(n).padStart(2, '0')
const dateOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const timeOf = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`
const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))
const dayLabel = (date: string) => {
  const text = new Date(`${date}T12:00`).toLocaleDateString('ro-RO', { weekday: 'short', day: 'numeric', month: 'short' })
  return text.charAt(0).toUpperCase() + text.slice(1)
}
const iso = (date: string, time: string, nextDay = false) => {
  const d = new Date(`${date}T${time}`)
  if (nextDay) d.setDate(d.getDate() + 1)
  return d.toISOString()
}

/** Manager correction of one entry's day and interval (PATCH). The activity and the rate stay the ones the entry was made with. */
export function EditEntryDialog({ entry, firstName, onClose }: EditEntryDialogProps) {
  const [last, setLast] = useState(entry)
  const [opened, setOpened] = useState(false)
  const [date, setDate] = useState('')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [rate, setRate] = useState('')
  const update = useUpdateTimeEntry()
  if (!entry && opened) setOpened(false)
  // Also on reopening the same entry, so values left over from a cancelled edit don't come back.
  if (entry && (entry !== last || !opened)) {
    setOpened(true)
    setLast(entry)
    setDate(dateOf(new Date(entry.time_start)))
    setStart(timeOf(new Date(entry.time_start)))
    setEnd(timeOf(new Date(entry.time_end)))
    setRate(String(parseFloat(entry.rate_applied)))
  }
  if (entry && !last) return null

  const oldRate = last ? parseFloat(last.rate_applied) : 0
  const newRate = parseFloat(rate)
  const rateOk = newRate > 0 && newRate <= 100_000
  const rateChanged = rateOk && Math.abs(newRate - oldRate) >= 0.005
  // An end at or before the start means it ends the next day (night shift). shortcut: one day max, an entry longer than 24h can't be re-edited here.
  const overnight = start !== '' && end !== '' && minutes(end) < minutes(start)
  const hours = start === '' || end === '' || start === end ? 0 : (minutes(end) - minutes(start) + (overnight ? 1440 : 0)) / 60
  const timeOk = date !== '' && hours > 0
  const valid = timeOk && rateOk
  // The server accepts entries up to a week ahead; a lower max would block saving a future-dated entry with no visible message.
  const latest = dateOf(new Date(new Date().getTime() + 7 * 86_400_000))
  const name = firstName || 'Angajatul'

  const save = () => {
    if (!entry || !valid || update.isPending) return
    update.mutate(
      {
        entryId: entry.id,
        data: { time_start: iso(date, start), time_end: iso(date, end, overnight), ...(rateChanged && { rate_applied: newRate.toFixed(2) }) },
      },
      { onSuccess: onClose },
    )
  }

  return (
    <Sheet
      open={entry !== null}
      onClose={onClose}
      title={`Corectează pontajul · ${name}`}
      titleExtra={<InfoTip size={15} text={`${name} va vedea pontajul corectat. Corectura rămâne în Audit, cu valorile vechi.`} />}
      footer={
        <div className="flex items-center justify-end gap-2">
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            Anulează
          </button>
          <button type="submit" form="edit-entry-form" className="btn btn-primary btn-sm" disabled={!valid || update.isPending}>
            {update.isPending && <span className="loading loading-spinner loading-xs" />}
            Salvează corectura
          </button>
        </div>
      }
    >
      <form
        id="edit-entry-form"
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
        className="grid grid-cols-2 gap-x-3 gap-y-4 pt-0.5 md:grid-cols-[1.25fr_1fr_1fr]"
      >
        <EntryTotal
          ok={valid}
          problem={timeOk ? 'Tariful trebuie să fie mai mare decât 0.' : 'Ora de final trebuie să fie diferită de ora de început.'}
          total={payOf(hours, newRate)}
          hours={hours}
          rate={newRate}
          overnight={overnight}
          before={last ? payOf(hoursOf(last), oldRate) : undefined}
        />
        <div className="col-span-full">
          <Field id="edit-activity" label="Activitate">
            <div className="flex h-10 items-center gap-2 rounded-lg bg-surface-2 px-3 text-sm font-medium text-ink-soft">
              <span className="size-2 rounded-full" style={{ background: last ? getActivityColor(last.activity.id) : undefined }} />
              {last?.activity.activity_name}
            </div>
          </Field>
        </div>
        <div className="col-span-full md:col-span-1">
          <Field id="edit-date" label="Data">
            <div className={`${INPUT} relative flex cursor-pointer items-center justify-between gap-2`}>
              <span className="truncate font-semibold">{date ? dayLabel(date) : ''}</span>
              <CalendarDays aria-hidden className="size-[15px] shrink-0 text-ink-muted" />
              <input
                id="edit-date"
                type="date"
                value={date}
                max={latest}
                onChange={(e) => e.target.value && setDate(e.target.value)}
                onClick={(e) => e.currentTarget.showPicker?.()}
                className="absolute inset-0 size-full cursor-pointer opacity-0"
              />
            </div>
          </Field>
        </div>
        <Field id="edit-start" label="De la">
          <input id="edit-start" type="time" className={INPUT} value={start} onChange={(e) => e.target.value && setStart(e.target.value)} />
        </Field>
        <Field id="edit-end" label="Până la">
          <input id="edit-end" type="time" className={INPUT} value={end} onChange={(e) => e.target.value && setEnd(e.target.value)} />
        </Field>
        <div className="col-span-full">
          <Field
            id="edit-rate"
            label="Tarif pe acest pontaj"
            tip="Se schimbă doar acest pontaj. Rămâne marcat „Tarif modificat”, iar o schimbare de tarif cu dată nu îl mai atinge."
            extra={rateChanged && <button type="button" onClick={() => setRate(String(oldRate))} className="cursor-pointer text-xs font-semibold text-primary-text">Revino la {money2.format(oldRate)}</button>}
          >
            <div className="relative">
              <input
                id="edit-rate"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                className={`${INPUT} pr-16 font-semibold tabular-nums`}
              />
              <span aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-ink-muted">
                RON/h
              </span>
            </div>
          </Field>
        </div>
      </form>
    </Sheet>
  )
}
