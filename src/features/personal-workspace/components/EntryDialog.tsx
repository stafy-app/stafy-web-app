import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import type { TimeEntryOut } from '@stafy/api/generated/endpoints/index.schemas'
import { Field, INPUT } from '@stafy/components/ui/Field'
import { Sheet } from '@stafy/components/ui/Sheet'
import { useEmployeeTimeEntries } from '@stafy/hooks/useEmployeeTimeEntries'
import { useEmployeeRates } from '@stafy/hooks/useEmployeeRates'
import { useCreateTimeEntry, useUpdateTimeEntry } from '@stafy/hooks/useMyTime'
import { useProfile } from '@stafy/hooks/useProfile'
import { getActivityColor } from '@stafy/utils/activityColor'
import { fmtRon } from '@stafy/utils/format'
import { getCurrentPeriod } from '@stafy/utils/period'

interface EntryDialogProps {
  open: boolean
  onClose: () => void
  /** Set to correct an existing entry (its activity stays); unset to add a new one. */
  entry?: TimeEntryOut | null
}

const NOTE_MAX = 140
const pad = (n: number) => String(n).padStart(2, '0')
const dateOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const timeOf = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`
const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))
const iso = (date: string, time: string, nextDay = false) => {
  const d = new Date(`${date}T${time}`)
  if (nextDay) d.setDate(d.getDate() + 1)
  return d.toISOString()
}

/** Add a time entry (or correct your own): activity with a rate, day, interval, optional note, live pay estimate. */
export function EntryDialog({ open, onClose, entry }: EntryDialogProps) {
  const { data: profile } = useProfile()
  const { year, month } = getCurrentPeriod()
  // Company-scoped (the self-service rates list spans every company the user has been in).
  const ratesQuery = useEmployeeRates(profile?.id ?? 0, year, month, profile?.id != null)
  const monthQuery = useEmployeeTimeEntries(profile?.id ?? 0, year, month, undefined, profile?.id != null)
  const create = useCreateTimeEntry()
  const update = useUpdateTimeEntry()

  const rates = (ratesQuery.data?.data ?? []).filter((r) => r.hourly_rate_gross)
  const [wasOpen, setWasOpen] = useState(false)
  const [activityId, setActivityId] = useState('')
  const [date, setDate] = useState('')
  const [start, setStart] = useState('09:00')
  const [end, setEnd] = useState('13:00')
  const [note, setNote] = useState('')

  // Reset the form each time the dialog opens: the entry's values, or the last entry's activity and hours.
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      const last = [...(monthQuery.data?.data ?? [])].sort((a, b) => b.time_start.localeCompare(a.time_start))[0]
      const from = entry ?? (last && rates.some((r) => r.activity_id === last.activity.id) ? last : undefined)
      setActivityId(String(from?.activity.id ?? rates[0]?.activity_id ?? ''))
      setDate(entry ? dateOf(new Date(entry.time_start)) : dateOf(new Date()))
      setStart(from ? timeOf(new Date(from.time_start)) : '09:00')
      setEnd(from ? timeOf(new Date(from.time_end)) : '13:00')
      setNote(entry?.note ?? '')
    }
  }

  const chosen = rates.find((r) => String(r.activity_id) === activityId)
  const rate = entry ? parseFloat(entry.rate_applied) : parseFloat(chosen?.hourly_rate_gross ?? '0')
  // The server prices a new entry with the rate in force at its start; before the current rate began that is an older one.
  const earlier = !entry && !!chosen?.valid_since && new Date(`${date}T${start}`) < new Date(chosen.valid_since)
  // An end at or before the start means it ends the next day (night shift). shortcut: one day max, an entry longer than 24h can't be re-edited here.
  const overnight = minutes(end) < minutes(start)
  const hours = start === end ? 0 : (minutes(end) - minutes(start) + (overnight ? 1440 : 0)) / 60
  const valid = (entry || activityId) && date && hours > 0
  const busy = create.isPending || update.isPending
  const hh = Math.floor(hours)
  const mm = Math.round((hours - hh) * 60)

  const submit = () => {
    if (!valid || busy) return
    const trimmed = note.trim()
    if (entry) {
      update.mutate({ entryId: entry.id, data: { time_start: iso(date, start), time_end: iso(date, end, overnight), note: trimmed || null } }, { onSuccess: onClose })
    } else {
      create.mutate({ time_start: iso(date, start), time_end: iso(date, end, overnight), activity_id: Number(activityId), note: trimmed || null }, { onSuccess: onClose })
    }
  }

  const noRates = !entry && ratesQuery.isSuccess && rates.length === 0
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={entry ? 'Editează pontajul' : 'Pontaj nou'}
      footer={
        noRates ? (
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
              Închide
            </button>
            {profile?.is_own_company && (
              <Link to="/me/rates" className="btn btn-primary btn-sm" onClick={onClose}>
                Setează tarifele
              </Link>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <span aria-live="polite" className={`text-[13px] tabular-nums ${hours > 0 ? 'text-ink-soft' : 'text-error'}`}>
              {hours > 0 ? (
                <>
                  <strong className="text-ink">{hh}h {pad(mm)}m</strong>{overnight && ' (+1 zi)'} ·{' '}
                  {earlier ? (
                    'tariful valabil la acea dată'
                  ) : (
                    <>
                      {rate} RON/h · <strong className="text-ink">{fmtRon(hours * rate)}</strong> brut
                    </>
                  )}
                </>
              ) : (
                'Ora de final trebuie să fie diferită de ora de început.'
              )}
            </span>
            <span className="flex gap-2">
              <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
                Anulează
              </button>
              <button type="submit" form="entry-form" className="btn btn-primary btn-sm" disabled={!valid || busy}>
                {busy && <span className="loading loading-spinner loading-xs" />}
                {entry ? 'Salvează modificările' : 'Salvează'}
              </button>
            </span>
          </div>
        )
      }
    >
      {noRates ? (
        <p className="m-0 text-sm text-ink-soft">
          {profile?.is_own_company ? 'Ca să pontezi, ai nevoie de cel puțin o activitate cu tarif pe oră.' : 'Managerul nu ți-a setat încă niciun tarif, deci nu poți ponta.'}
        </p>
      ) : (
        <form
          id="entry-form"
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
          className="grid grid-cols-2 gap-x-3 gap-y-4 pt-0.5"
        >
          <div className="col-span-2">
            <Field id="entry-activity" label="Activitate">
              {entry ? (
                <div className="flex h-10 items-center gap-2 rounded-lg bg-surface-2 px-3 text-sm text-ink-soft">
                  <span className="size-2 rounded-full" style={{ background: getActivityColor(entry.activity.id) }} />
                  {entry.activity.activity_name}
                </div>
              ) : (
                <select id="entry-activity" className={`select ${INPUT}`} value={activityId} onChange={(e) => setActivityId(e.target.value)}>
                  {rates.map((r) => (
                    <option key={r.activity_id} value={r.activity_id}>
                      {r.activity_name} · {r.hourly_rate_gross} RON/h
                    </option>
                  ))}
                </select>
              )}
            </Field>
          </div>
          <div className="col-span-2">
            <Field id="entry-date" label="Data">
              <input id="entry-date" type="date" className={INPUT} value={date} max={dateOf(new Date())} onChange={(e) => e.target.value && setDate(e.target.value)} />
            </Field>
          </div>
          <Field id="entry-start" label="De la">
            <input id="entry-start" type="time" className={INPUT} value={start} onChange={(e) => e.target.value && setStart(e.target.value)} />
          </Field>
          <Field id="entry-end" label="Până la">
            <input id="entry-end" type="time" className={INPUT} value={end} onChange={(e) => e.target.value && setEnd(e.target.value)} />
          </Field>
          <div className="col-span-2">
            <Field id="entry-note" label={`Notă (opțional · ${note.length}/${NOTE_MAX})`}>
              <textarea
                id="entry-note"
                rows={2}
                maxLength={NOTE_MAX}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="ex. Bugfix login, ședință cu clientul…"
                className="textarea w-full resize-none border-transparent bg-surface-2 text-sm"
              />
            </Field>
          </div>
        </form>
      )}
    </Sheet>
  )
}
