import { ADMIN_CONTROL } from '@stafy/features/admin/components/ui/AdminField'

const MONTHS = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie']
const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] // leap year: 29 February is allowed

interface MonthDayFieldProps {
  label: string
  /** `MM-DD`. */
  value: string
  onChange: (value: string) => void
}

/** A day of the year without a year: the window repeats every year. */
export function MonthDayField({ label, value, onChange }: MonthDayFieldProps) {
  const month = Number(value.slice(0, 2))
  const day = Number(value.slice(3))
  const pad = (n: number) => String(n).padStart(2, '0')

  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-[13px] font-medium text-[var(--color-ink-soft)]">{label}</legend>
      <div className="flex gap-2">
        <select
          aria-label={`${label}, luna`}
          className={`select select-sm ${ADMIN_CONTROL}`}
          value={month}
          onChange={(event) => {
            const next = Number(event.target.value)
            onChange(`${pad(next)}-${pad(Math.min(day, DAYS_IN_MONTH[next - 1]))}`)
          }}
        >
          {MONTHS.map((name, index) => (
            <option key={name} value={index + 1}>
              {name}
            </option>
          ))}
        </select>
        <select
          aria-label={`${label}, ziua`}
          className={`select select-sm w-[76px] ${ADMIN_CONTROL}`}
          value={day}
          onChange={(event) => onChange(`${pad(month)}-${pad(Number(event.target.value))}`)}
        >
          {Array.from({ length: DAYS_IN_MONTH[month - 1] }, (_, index) => (
            <option key={index + 1} value={index + 1}>
              {index + 1}
            </option>
          ))}
        </select>
      </div>
    </fieldset>
  )
}
