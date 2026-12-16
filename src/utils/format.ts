export const money0 = new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 0 })
export const money2 = new Intl.NumberFormat('ro-RO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const hoursFmt = new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 1 })

export const fmtH = (h: number) => `${hoursFmt.format(h)}h`
export const fmtRon = (v: number) => `${money0.format(v)} RON`
