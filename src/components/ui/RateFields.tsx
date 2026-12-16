import { Field, INPUT } from '@stafy/components/ui/Field'
import { money2 } from '@stafy/utils/format'
import { isoDay } from '@stafy/utils/period'


interface RateFieldsProps {
  value: string
  onValue: (v: string) => void
  /** "Se aplică de la", YYYY-MM-DD, never after today. */
  from: string
  onFrom: (v: string) => void
  /** The rate in force now, when editing one. */
  current?: number
}

/** Rate + start day of a rate change. A day in the past re-prices every entry from it on (backend `valid_from`). */
export function RateFields({ value, onValue, from, onFrom, current }: RateFieldsProps) {
  const today = isoDay(new Date())
  const monthStart = `${today.slice(0, 8)}01`
  const quick: [string, string][] = [['Azi', today], ...(monthStart !== today ? [[`1 ${new Date(`${monthStart}T12:00`).toLocaleDateString('ro-RO', { month: 'short' })}`, monthStart] as [string, string]] : [])]
  const v = Number(value)
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field id="rate-v" label="Tarif pe oră (brut)">
        <div className="relative">
          <input id="rate-v" className={`${INPUT} pr-16 font-bold tabular-nums`} type="number" inputMode="decimal" min="0" step="0.01" autoFocus value={value} onChange={(e) => onValue(e.target.value)} placeholder="0" />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-ink-muted">RON/h</span>
        </div>
      </Field>
      <div>
        <div className="mb-1.5 flex items-baseline justify-between">
          <label htmlFor="rate-from" className="text-xs font-semibold text-ink-soft">
            Se aplică de la
          </label>
          <span className="inline-flex gap-2">
            {quick.map(([label, day]) => (
              <button key={label} type="button" onClick={() => onFrom(day)} className={`border-0 bg-transparent p-0 text-xs font-semibold ${from === day ? 'text-primary-text' : 'text-ink-muted'}`}>
                {label}
              </button>
            ))}
          </span>
        </div>
        <input id="rate-from" className={INPUT} type="date" max={today} value={from} onChange={(e) => e.target.value && onFrom(e.target.value)} />
      </div>
      <p className="m-0 text-xs text-ink-muted sm:col-span-2">
        {from < today && v > 0 ? (
          <span role="status" className="block rounded-lg bg-warning/10 px-3 py-2 text-[13px] leading-snug text-ink-soft">
            <strong className="text-ink">Pontajele de la {new Date(`${from}T12:00`).toLocaleDateString('ro-RO', { day: 'numeric', month: 'short' })} încoace</strong> se recalculează la {money2.format(v)} RON/h.
          </span>
        ) : current !== undefined ? (
          `Pontajele de dinainte de data aleasă rămân la ${money2.format(current)} RON/h.`
        ) : (
          'Tariful se aplică pontajelor de la data aleasă înainte.'
        )}
      </p>
    </div>
  )
}
