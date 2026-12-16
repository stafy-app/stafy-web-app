import { useState } from 'react'
import { CalendarDays, ChevronRight, Plus } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import type { TimeEntryOut } from '@stafy/api/generated/endpoints/index.schemas'
import { Field, INPUT } from '@stafy/components/ui/Field'
import { Sheet } from '@stafy/components/ui/Sheet'
import { useEmployeeTimeEntries } from '@stafy/hooks/useEmployeeTimeEntries'
import { useEmployeeRates } from '@stafy/hooks/useEmployeeRates'
import { useCreateTimeEntry, useUpdateTimeEntry } from '@stafy/hooks/useMyTime'
import { useProfile } from '@stafy/hooks/useProfile'
import { getActivityColor } from '@stafy/utils/activityColor'
import { money2 } from '@stafy/utils/format'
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
/** End time `n` hours after `start`, capped at 23:59 (the quick picks never roll into the next day). */
const timeAfter = (start: string, n: number) => {
  const m = Math.min(minutes(start) + n * 60, 23 * 60 + 59)
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`
}
const dayLabel = (date: string) => {
  const text = new Date(`${date}T12:00`).toLocaleDateString('ro-RO', { weekday: 'short', day: 'numeric', month: 'short' })
  return text.charAt(0).toUpperCase() + text.slice(1)
}
const QUICK = (on: boolean) =>
  `cursor-pointer text-xs font-semibold transition-colors ${on ? 'text-primary-text' : 'text-ink-muted hover:text-ink'}`
const CHIP = (on: boolean) =>
  `inline-flex min-h-8 cursor-pointer items-center rounded-full px-3 text-[13px] font-semibold transition-colors ${on ? 'bg-primary-soft text-primary-text' : 'bg-surface-2 text-ink hover:bg-line-soft'}`
const iso = (date: string, time: string, nextDay = false) => {
  const d = new Date(`${date}T${time}`)
  if (nextDay) d.setDate(d.getDate() + 1)
  return d.toISOString()
}

/** Phone interval picker: the time in large type; tapping opens the phone's own time picker. */
function TimeTile({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative min-w-0 flex-1 cursor-pointer rounded-[10px] bg-surface-2 px-3 py-2">
      <div className="text-[11.5px] font-medium text-ink-muted">{label}</div>
      <div className="text-[17px] font-bold leading-snug tracking-tight tabular-nums text-ink">{value}</div>
      <input
        type="time"
        value={value}
        aria-label={label}
        onChange={(e) => e.target.value && onChange(e.target.value)}
        onClick={(e) => e.currentTarget.showPicker?.()}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
      />
    </div>
  )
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
  const [noteOpen, setNoteOpen] = useState(false)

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
      setNoteOpen(!!entry?.note)
    }
  }

  const chosen = rates.find((r) => String(r.activity_id) === activityId)
  const rate = entry ? parseFloat(entry.rate_applied) : parseFloat(chosen?.hourly_rate_gross ?? '0')
  // The server prices a new entry with the rate in force at its start; before the current rate began that is an older one.
  const earlier = !entry && !!chosen?.valid_since && new Date(`${date}T${start}`) < new Date(chosen.valid_since)
  // An end at or before the start means it ends the next day (night shift). shortcut: one day max, an entry longer than 24h can't be re-edited here.
  const overnight = minutes(end) < minutes(start)
  const hours = start === end ? 0 : (minutes(end) - minutes(start) + (overnight ? 1440 : 0)) / 60
  // The server refuses an end more than a week ahead; say it before submit.
  const future = hours > 0 && !!date && new Date(iso(date, end, overnight)).getTime() > new Date().getTime() + 7 * 86_400_000
  const ok = hours > 0 && !future
  const valid = (entry || activityId) && date && ok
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
  const today = dateOf(new Date())
  const latest = dateOf(new Date(new Date().getTime() + 7 * 86_400_000))
  const yesterday = dateOf(new Date(new Date().setDate(new Date().getDate() - 1)))
  const total = hours * rate
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={entry ? 'Editează pontajul' : 'Pontaj nou'}
      tall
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
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
              Anulează
            </button>
            <button type="submit" form="entry-form" className="btn btn-primary btn-sm" disabled={!valid || busy}>
              {busy && <span className="loading loading-spinner loading-xs" />}
              {entry ? 'Salvează modificările' : 'Salvează'}
            </button>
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
          className="grid grid-cols-2 gap-x-3 gap-y-4 pt-0.5 md:grid-cols-[1.25fr_1fr_1fr]"
        >
          <div
            aria-live="polite"
            className={`col-span-full rounded-xl px-4 py-3.5 ${ok ? 'bg-primary-soft' : 'bg-error/10 text-sm text-error'}`}
          >
            {ok ? (
              <div className="flex items-end justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-ink-soft">Total brut</div>
                  {earlier ? (
                    <div className="mt-1 text-sm font-semibold text-ink">Se calculează cu tariful valabil la acea dată</div>
                  ) : (
                    <div className="truncate text-[28px] font-bold leading-tight tracking-tight text-ink tabular-nums">
                      {money2.format(total)} <span className="text-sm font-semibold text-ink-soft">RON</span>
                    </div>
                  )}
                </div>
                <dl className="m-0 shrink-0 text-right text-[13px] tabular-nums text-ink-soft">
                  <div className="flex justify-end gap-2">
                    <dt>Durată</dt>
                    <dd className="m-0 font-semibold text-ink">
                      {hh}h {pad(mm)}m{overnight && ' (+1 zi)'}
                    </dd>
                  </div>
                  {!earlier && (
                    <div className="flex justify-end gap-2">
                      <dt>Tarif</dt>
                      <dd className="m-0 font-semibold text-ink">{rate} RON/h</dd>
                    </div>
                  )}
                </dl>
              </div>
            ) : (
              future ? 'Poți ponta cel mult o săptămână în față.' : 'Ora de final trebuie să fie diferită de ora de început.'
            )}
          </div>
          <div className="hidden md:contents">
          <div className="col-span-full">
            <Field id="entry-activity" label="Activitate">
              {entry ? (
                <div className="flex h-10 items-center gap-2 rounded-lg bg-surface-2 px-3 text-sm text-ink-soft">
                  <span className="size-2 rounded-full" style={{ background: getActivityColor(entry.activity.id) }} />
                  {entry.activity.activity_name}
                </div>
              ) : (
                <div className="relative flex items-center">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 size-2 rounded-full"
                    style={{ background: getActivityColor(Number(activityId)) }}
                  />
                  <select id="entry-activity" className={`select pl-7 ${INPUT}`} value={activityId} onChange={(e) => setActivityId(e.target.value)}>
                    {rates.map((r) => (
                      <option key={r.activity_id} value={r.activity_id}>
                        {r.activity_name} · {r.hourly_rate_gross} RON/h
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </Field>
          </div>
          <div className="col-span-full md:col-span-1">
            <Field
              id="entry-date"
              label="Data"
              extra={([['Azi', today], ['Ieri', yesterday]] as const).map(([text, value]) => (
                <button key={text} type="button" aria-pressed={date === value} onClick={() => setDate(value)} className={QUICK(date === value)}>
                  {text}
                </button>
              ))}
            >
              <div className={`${INPUT} relative flex cursor-pointer items-center justify-between gap-2`}>
                <span className="truncate font-semibold">{dayLabel(date)}</span>
                <CalendarDays aria-hidden className="size-[15px] shrink-0 text-ink-muted" />
                <input
                  id="entry-date"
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
          <Field id="entry-start" label="De la">
            <input id="entry-start" type="time" className={INPUT} value={start} onChange={(e) => e.target.value && setStart(e.target.value)} />
          </Field>
          <Field
            id="entry-end"
            label="Până la"
            extra={[1, 2, 4].map((n) => {
              const target = timeAfter(start, n)
              return (
                <button key={n} type="button" aria-pressed={end === target} onClick={() => setEnd(target)} className={QUICK(end === target)}>
                  +{n}h
                </button>
              )
            })}
          >
            <input id="entry-end" type="time" className={INPUT} value={end} onChange={(e) => e.target.value && setEnd(e.target.value)} />
          </Field>
          <div className="col-span-full">
            <Field
              id="entry-note"
              label="Notă"
              extra={<span className="font-medium text-ink-muted">opțional · {note.length}/{NOTE_MAX}</span>}
            >
              <textarea
                id="entry-note"
                rows={2}
                maxLength={NOTE_MAX}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                onKeyDown={(e) => (e.metaKey || e.ctrlKey) && e.key === 'Enter' && submit()}
                placeholder="ex. Bugfix login, ședință cu clientul…"
                className="textarea w-full resize-none border-transparent bg-surface-2 text-sm"
              />
            </Field>
          </div>
          </div>
          <div className="col-span-full flex flex-col gap-3.5 md:hidden">
            <div>
              <div className="mb-2 text-xs font-semibold text-ink-soft">Activitate</div>
              {entry ? (
                <div className="flex h-10 items-center gap-2 rounded-lg bg-surface-2 px-3 text-sm text-ink-soft">
                  <span className="size-2 rounded-full" style={{ background: getActivityColor(entry.activity.id) }} />
                  {entry.activity.activity_name}
                </div>
              ) : (
                <div role="radiogroup" aria-label="Activitate" className="flex flex-wrap gap-2">
                  {rates.map((r) => (
                    <button
                      key={r.activity_id}
                      type="button"
                      role="radio"
                      aria-checked={String(r.activity_id) === activityId}
                      onClick={() => setActivityId(String(r.activity_id))}
                      className={`${CHIP(String(r.activity_id) === activityId)} gap-1.5`}
                    >
                      <span aria-hidden className="size-[7px] rounded-full" style={{ background: getActivityColor(r.activity_id) }} />
                      {r.activity_name}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div>
              <div className="mb-2 text-xs font-semibold text-ink-soft">Ziua</div>
              <div role="radiogroup" aria-label="Ziua" className="flex flex-wrap gap-1.5">
                <button type="button" role="radio" aria-checked={date === today} onClick={() => setDate(today)} className={CHIP(date === today)}>
                  Azi
                </button>
                <button type="button" role="radio" aria-checked={date === yesterday} onClick={() => setDate(yesterday)} className={CHIP(date === yesterday)}>
                  Ieri
                </button>
                <label className={`${CHIP(date !== today && date !== yesterday)} relative gap-1.5`}>
                  <CalendarDays aria-hidden className="size-[13px]" />
                  {date !== today && date !== yesterday ? dayLabel(date) : 'Altă zi'}
                  <input
                    type="date"
                    value={date}
                    max={latest}
                    aria-label="Alege altă zi"
                    onChange={(e) => e.target.value && setDate(e.target.value)}
                    onClick={(e) => e.currentTarget.showPicker?.()}
                    className="absolute inset-0 size-full cursor-pointer opacity-0"
                  />
                </label>
              </div>
            </div>
            <div>
              <div className="mb-2 text-xs font-semibold text-ink-soft">Interval</div>
              <div className="flex items-center gap-2">
                <TimeTile label="Început" value={start} onChange={setStart} />
                <ChevronRight aria-hidden className="size-4 shrink-0 text-ink-muted" />
                <TimeTile label="Sfârșit" value={end} onChange={setEnd} />
              </div>
              <div role="group" aria-label="Durată rapidă" className="mt-2 flex gap-1.5">
                {[1, 2, 4].map((n) => {
                  const target = timeAfter(start, n)
                  return (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={end === target}
                      aria-label={`Sfârșit la ${n} ${n === 1 ? 'oră' : 'ore'} după început`}
                      onClick={() => setEnd(target)}
                      className={`${CHIP(end === target)} min-h-[30px] flex-1 text-xs font-bold tabular-nums`}
                    >
                      +{n}h
                    </button>
                  )
                })}
              </div>
            </div>
            <div>
              {noteOpen || note ? (
                <>
                  <label htmlFor="entry-note-m" className="mb-2 flex justify-between text-xs font-semibold text-ink-soft">
                    <span>
                      Notă <span className="font-medium text-ink-muted">(opțional)</span>
                    </span>
                    <span className="font-medium tabular-nums text-ink-muted">
                      {note.length}/{NOTE_MAX}
                    </span>
                  </label>
                  <textarea
                    id="entry-note-m"
                    rows={2}
                    maxLength={NOTE_MAX}
                    value={note}
                    autoFocus={!entry}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="ex. Bugfix login, ședință cu clientul…"
                    className="textarea w-full resize-none border-transparent bg-surface-2 text-base"
                  />
                </>
              ) : (
                <button type="button" onClick={() => setNoteOpen(true)} className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 text-sm font-semibold text-primary-text">
                  <Plus aria-hidden className="size-4" /> Adaugă o notă
                </button>
              )}
            </div>
          </div>
        </form>
      )}
    </Sheet>
  )
}
