import { WINTER_MOMENTS } from '@stafy/features/seasonal/moments'
import type { SeasonArea, SeasonConfig, SeasonWindow } from '@stafy/features/seasonal/types'

export interface SeasonLayers {
  /** Snow, cloud, day/night switch. */
  winter: boolean
  /** Lights, hat, greeting and its messages. */
  holidays: boolean
}

const NONE: SeasonLayers = { winter: false, holidays: false }

const pad2 = (n: number) => String(n).padStart(2, '0')
const monthDay = (d: Date) => `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`

/** `MM-DD` windows repeat every year; one with start after end runs over New Year. */
export function inWindow(window: SeasonWindow, date = new Date()): boolean {
  const today = monthDay(date)
  return window.start <= window.end
    ? today >= window.start && today <= window.end
    : today >= window.start || today <= window.end
}

/** Which layers the config switches on today for an area. The admin console always passes the audience check. */
export function activeLayers(config: SeasonConfig, area: SeasonArea, date = new Date()): SeasonLayers {
  if (!config.enabled || config.mode === 'off') return NONE
  if (area !== 'admin' && !config.audience[area]) return NONE
  if (config.mode === 'on') return { winter: true, holidays: true }
  return { winter: inWindow(config.winter, date), holidays: inWindow(config.holidays, date) }
}

// ── Dated greeting messages ────────────────────────────────────────────────────────────────────────────────────────

const dayIndex = (mmdd: string) => Math.round((new Date(2001, Number(mmdd.slice(0, 2)) - 1, Number(mmdd.slice(3))).getTime() - new Date(2001, 0, 1).getTime()) / 864e5)
export const spanDays = (start: string, end: string) => (dayIndex(end) >= dayIndex(start) ? dayIndex(end) - dayIndex(start) : dayIndex(end) + 365 - dayIndex(start))
export const within = (today: string, start: string, end: string) => (start <= end ? today >= start && today <= end : today >= start || today <= end)

/** Where two periods overlap, the shorter one wins on the shared days (Moș Nicolae over "Până la Crăciun"). */
export function momentFor(config: SeasonConfig, date = new Date()) {
  const today = monthDay(date)
  const hits = WINTER_MOMENTS.map((m) => {
    const override = config.moments[m.id]
    return { moment: m, override, start: override?.start ?? m.start, end: override?.end ?? m.end }
  })
    .filter((h) => !h.override?.off && within(today, h.start, h.end))
    .sort((a, b) => spanDays(a.start, a.end) - spanDays(b.start, b.end))
  return hits[0] ?? null
}

const fillYear = (text: string, date: Date) => text.replace(/\{an\}/g, String(date.getFullYear()))

export interface GreetingMessage {
  id: string
  title: string
  text: string
}

/** The message of the day (when on and there is one) or the fixed text. */
export function messageFor(config: SeasonConfig, date = new Date()): GreetingMessage {
  if (config.message_mode === 'auto') {
    const hit = momentFor(config, date)
    if (hit) {
      return {
        id: hit.moment.id,
        title: fillYear(hit.override?.title || hit.moment.title, date),
        text: fillYear(hit.override?.text || hit.moment.text, date),
      }
    }
  }
  return { id: 'fixed', title: fillYear(config.greeting_title, date), text: fillYear(config.greeting_text, date) }
}

const days = (n: number) => (n === 1 ? 'o zi' : n % 100 === 0 || n % 100 >= 20 ? `${n} de zile` : `${n} zile`)

/** Before Christmas and between the holidays only; on the days themselves the message speaks. */
function countdown(date: Date) {
  const y = date.getFullYear()
  const m = date.getMonth() + 1
  const d = date.getDate()
  const start = new Date(y, m - 1, d).getTime()
  if (m === 12 && d < 24) return { n: Math.round((new Date(y, 11, 25).getTime() - start) / 864e5), to: 'Crăciun' as const }
  if (m === 12 && d >= 27 && d <= 30) return { n: Math.round((new Date(y + 1, 0, 1).getTime() - start) / 864e5), to: y + 1 }
  return null
}

export function holidayCountdown(date = new Date()): string | null {
  const m = date.getMonth() + 1
  const d = date.getDate()
  if (m === 12 && d === 24) return 'Mâine e Crăciunul'
  const c = countdown(date)
  if (!c) return null
  if (c.to !== 'Crăciun' && c.n === 1) return `Mâine intrăm în ${c.to}`
  return `Mai ${c.n === 1 ? 'e' : 'sunt'} ${days(c.n)} ${c.to === 'Crăciun' ? 'până la Crăciun' : `până în ${c.to}`}`
}

const dayWord = (n: number) => (n === 1 ? 'zi' : n % 100 === 0 || n % 100 >= 20 ? 'de zile' : 'zile')

/** For the big dialog: the number apart from its label ("15" and "zile până la Crăciun"). */
export function countdownParts(date = new Date()): { n: number; label: string } | null {
  const c = countdown(date)
  if (!c) return null
  return { n: c.n, label: `${dayWord(c.n)} ${c.to === 'Crăciun' ? 'până la Crăciun' : `până în ${c.to}`}` }
}
