export interface Period {
  year: number
  month: number
}

export const MONTHS_RO = [
  'ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie',
  'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie',
]

/** "Decembrie 2026". */
export const monthLabel = (year: number, month: number) => {
  const s = new Date(year, month - 1, 1).toLocaleDateString('ro-RO', { month: 'long', year: 'numeric' })
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/** "Dec" (capitalised, no dot). */
export const monthShort = (year: number, month: number) => {
  const s = new Date(year, month - 1, 1).toLocaleDateString('ro-RO', { month: 'short' }).replace('.', '')
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export function getCurrentPeriod(): Period {
  const now = new Date()
  return { year: now.getFullYear(), month: now.getMonth() + 1 }
}

export function getAdjacentPeriod(period: Period, delta: 1 | -1): Period {
  if (delta === -1) {
    return period.month === 1
      ? { year: period.year - 1, month: 12 }
      : { year: period.year, month: period.month - 1 }
  }
  return period.month === 12
    ? { year: period.year + 1, month: 1 }
    : { year: period.year, month: period.month + 1 }
}

export const daysInMonth = (year: number, month: number) => new Date(year, month, 0).getDate()

/** Weekdays (Mon-Fri) in the month up to `lastDay`, or the whole month when omitted. */
export function weekdaysIn(year: number, month: number, lastDay = daysInMonth(year, month)): number {
  let n = 0
  for (let d = 1; d <= lastDay; d++) {
    const dow = new Date(year, month - 1, d).getDay()
    if (dow !== 0 && dow !== 6) n++
  }
  return n
}

/** "12 dec" for a day of a month. */
export const dayLabel = (year: number, month: number, day: number) =>
  new Date(year, month - 1, day).toLocaleDateString('ro-RO', { day: 'numeric', month: 'short' }).replace('.', '')

/** Local calendar day as YYYY-MM-DD (what a date input and the API's day fields use). */
export const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
