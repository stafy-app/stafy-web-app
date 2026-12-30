export const money0 = new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 0 })
export const money2 = new Intl.NumberFormat('ro-RO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** A duration in hours as "1h 20m", to the nearest minute. A 2-decimal value from the API maps back to its exact minutes. */
export const fmtH = (h: number) => {
  const min = Math.round(Math.abs(h) * 60)
  return `${h < 0 && min ? '-' : ''}${Math.floor(min / 60)}h\u00a0${String(min % 60).padStart(2, '0')}m`
}
export const fmtRon = (v: number) => `${money0.format(v)} RON`
