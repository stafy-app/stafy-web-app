import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Segmented } from '@stafy/components/ui/Segmented'
import { getActivityColor } from '@stafy/utils/activityColor'
import { ChartTip } from '@stafy/components/ui/ChartTip'
import { CARD, CARD_HEAD, CARD_SUB, CARD_TITLE } from '@stafy/components/ui/Card'
import { fmtH, hoursFmt } from '@stafy/utils/format'
import { monthLabel } from '@stafy/utils/period'
import type { FilledDay } from '@stafy/features/dashboard/utils'

interface HoursByDayCardProps {
  days: FilledDay[]
  year: number
  month: number
  isCurrent: boolean
  /** Who the hours belong to, shown in the subtitle. */
  scope?: string
}

type Mode = 'week' | 'month'
const HEIGHT = 180
const GAP_MONTH = 3
const GAP_WEEK = 10
const WEEKDAYS = ['Lun', 'Mar', 'Mie', 'Joi', 'Vin', 'Sâm', 'Dum']
const shortMonth = (year: number, month: number) => new Date(year, month - 1, 1).toLocaleDateString('ro-RO', { month: 'short' })

/** Mon-Sun weeks overlapping the month; `null` marks days of the neighbouring months. */
function weeksOf(year: number, month: number, last: number): (number | null)[][] {
  const lead = (new Date(year, month - 1, 1).getDay() + 6) % 7
  const cells: (number | null)[] = [...Array<null>(lead).fill(null), ...Array.from({ length: last }, (_, i) => i + 1)]
  while (cells.length % 7) cells.push(null)
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7))
}

/** Stacked bars of hours per day by activity; the legend filters the bars on hover. */
export function HoursByDayCard({ days, year, month, isCurrent, scope = 'toată echipa' }: HoursByDayCardProps) {
  const weeks = useMemo(() => weeksOf(year, month, days.length), [year, month, days.length])
  const todayWeek = isCurrent ? weeks.findIndex((w) => w.includes(new Date().getDate())) : -1
  const firstWorked = days.find((d) => d.hours > 0)?.day
  const defaultWeek = todayWeek >= 0 ? todayWeek : Math.max(0, weeks.findIndex((w) => firstWorked !== undefined && w.includes(firstWorked)))

  const [mode, setMode] = useState<Mode>('month')
  const [picked, setPicked] = useState<{ key: string; week: number } | null>(null)
  const [focus, setFocus] = useState<number | null>(null)
  const [hi, setHi] = useState<number | null>(null)

  const key = `${year}-${month}`
  const week = picked?.key === key ? picked.week : defaultWeek
  const shown = mode === 'month' ? days.map((d) => d.day) : weeks[week].map((d) => d)
  const bars = shown.map((day, i) => {
    const d = day === null ? null : days[day - 1]
    return { key: `${mode}${i}`, day, label: day === null ? '' : mode === 'month' ? `${day} ${shortMonth(year, month)}` : `${WEEKDAYS[i]} ${day} ${shortMonth(year, month)}`, d }
  })

  const acts = useMemo(() => {
    const byId = new Map<number, { id: number; name: string; hours: number }>()
    for (const b of bars) for (const a of b.d?.activities ?? []) {
      const slot = byId.get(a.activity_id) ?? { id: a.activity_id, name: a.activity_name, hours: 0 }
      slot.hours += a.hours
      byId.set(a.activity_id, slot)
    }
    return [...byId.values()].sort((a, b) => b.hours - a.hours)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days, mode, week])
  const total = acts.reduce((s, a) => s + a.hours, 0)
  const workedDays = bars.filter((b) => b.d && b.d.hours > 0).length

  const max = Math.max(1, ...bars.map((b) => b.d?.hours ?? 0))
  const mag = Math.pow(10, Math.floor(Math.log10(max)))
  const step = max / mag > 5 ? 2 * mag : max / mag > 2 ? mag : mag / 2
  const top = Math.ceil(max / step) * step
  const ticks: number[] = []
  for (let v = 0; v <= top + 1e-9; v += step) ticks.push(v)
  const gap = mode === 'month' ? GAP_MONTH : GAP_WEEK
  const hovered = hi !== null ? bars[hi] : null

  const scrub = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setHi(Math.max(0, Math.min(bars.length - 1, Math.floor(((e.clientX - r.left) / r.width) * bars.length))))
  }
  const weekRange = (() => {
    const real = weeks[week].filter((d): d is number => d !== null)
    return `${real[0]}–${real[real.length - 1]} ${shortMonth(year, month)}`
  })()

  return (
    <section className={CARD}>
      <div className={CARD_HEAD}>
        <div>
          <h2 className={CARD_TITLE}>Ore pe zi · {mode === 'month' ? monthLabel(year, month) : weekRange}</h2>
          <p className={CARD_SUB}>
            {total ? `${hoursFmt.format(total)}h în ${workedDays} ${workedDays === 1 ? 'zi' : 'zile'}${scope ? `, ${scope}` : ''}` : 'Nicio oră pontată în această perioadă'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {mode === 'week' && (
            <span className="flex items-center gap-1">
              <button type="button" aria-label="Săptămâna anterioară" disabled={week === 0} onClick={() => setPicked({ key, week: week - 1 })} className="btn btn-ghost btn-square btn-xs">
                <ChevronLeft className="size-4" />
              </button>
              <button type="button" aria-label="Săptămâna următoare" disabled={week === weeks.length - 1} onClick={() => setPicked({ key, week: week + 1 })} className="btn btn-ghost btn-square btn-xs">
                <ChevronRight className="size-4" />
              </button>
            </span>
          )}
          <Segmented<Mode> label="Perioadă" value={mode} onChange={setMode} options={[{ value: 'week', label: 'Săptămână' }, { value: 'month', label: 'Lună' }]} />
        </div>
      </div>

      <div className="px-5 pb-4 pt-5">
        <div className="grid grid-cols-[40px_minmax(0,1fr)] gap-2">
          <div className="relative" style={{ height: HEIGHT }} aria-hidden="true">
            {ticks.map((t) => (
              <span key={t} className="absolute right-0 translate-y-1/2 text-[11px] tabular-nums text-ink-muted" style={{ bottom: `${(t / top) * 100}%` }}>
                {hoursFmt.format(t)}h
              </span>
            ))}
          </div>
          <div>
            <div
              data-glow="ink"
              className="chart-glow relative cursor-crosshair touch-pan-y"
              style={{ height: HEIGHT }}
              onPointerMove={scrub}
              onPointerDown={scrub}
              onPointerLeave={() => setHi(null)}
              role="img"
              aria-label={bars.filter((b) => b.d?.hours).map((b) => `${b.label}: ${fmtH(b.d!.hours)}`).join(', ') || 'Nicio oră pontată'}
            >
              {ticks.map((t) => (
                <div key={t} aria-hidden="true" className={`absolute inset-x-0 border-t ${t ? 'border-dashed' : ''} border-line-soft`} style={{ bottom: `${(t / top) * 100}%` }} />
              ))}
              <div className="absolute inset-0 flex items-end px-0.5" style={{ gap }}>
                {bars.map((b, i) => {
                  const parts = (b.d?.activities ?? []).filter((a) => a.hours > 0)
                  return (
                    <div key={b.key} className="flex h-full flex-1 flex-col items-center justify-end transition-opacity motion-reduce:transition-none" style={{ opacity: hi !== null && hi !== i ? 0.4 : 1 }}>
                      <div
                        className="grow-y flex w-full flex-col-reverse gap-px overflow-hidden rounded-t-[4px]"
                        style={{ height: `${((b.d?.hours ?? 0) / top) * 100}%`, maxWidth: mode === 'week' ? 56 : 36, animationDelay: `${120 + i * 12}ms` }}
                      >
                        {parts.map((a) => (
                          <span key={a.activity_id} className="min-h-0.5 transition-opacity motion-reduce:transition-none" style={{ flex: a.hours, background: getActivityColor(a.activity_id), opacity: focus !== null && focus !== a.activity_id ? 0.18 : 1 }} />
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
              {hovered && hovered.d && (
                <ChartTip x={((hi! + 0.5) / bars.length) * 100} y={Math.max(-8, HEIGHT - (hovered.d.hours / top) * HEIGHT - 76 - Math.min(3, hovered.d.activities.length) * 16)}>
                  <div className="mb-1 flex justify-between gap-3">
                    <span className="text-ink-muted">{hovered.label}</span>
                    <strong className="tabular-nums">{hovered.d.hours ? fmtH(hovered.d.hours) : '—'}</strong>
                  </div>
                  {hovered.d.activities.map((a) => (
                    <div key={a.activity_id} className="flex items-center gap-1.5 leading-[1.6] tabular-nums text-ink-soft">
                      <span className="size-[7px] rounded-[2px]" style={{ background: getActivityColor(a.activity_id) }} />
                      <span className="flex-1">{a.activity_name}</span>
                      {fmtH(a.hours)}
                    </div>
                  ))}
                </ChartTip>
              )}
            </div>
            <div className="flex px-0.5 pt-1.5 text-[11px] tabular-nums text-ink-muted" style={{ gap }}>
              {bars.map((b, i) => {
                const show = mode === 'week' ? WEEKDAYS[i] : b.day === 1 || (b.day !== null && b.day % 5 === 0) ? String(b.day) : ''
                return (
                  <span key={b.key} className={`flex-1 whitespace-nowrap text-center ${hi === i ? 'font-bold text-ink' : ''}`}>
                    {hi === i && mode === 'month' ? b.day : show}
                  </span>
                )
              })}
            </div>
          </div>
        </div>

        {acts.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-x-[18px] gap-y-1.5 border-t border-line-soft pt-3 text-xs text-ink-muted" onPointerLeave={() => setFocus(null)}>
            {acts.map((a) => (
              <span
                key={a.id}
                className="inline-flex items-center gap-1.5 transition-opacity motion-reduce:transition-none"
                style={{ opacity: focus !== null && focus !== a.id ? 0.4 : 1 }}
                onPointerEnter={() => setFocus(a.id)}
                onPointerDown={() => setFocus(focus === a.id ? null : a.id)}
              >
                <span aria-hidden="true" className="size-2 rounded-[3px]" style={{ background: getActivityColor(a.id) }} />
                <span className="font-semibold text-ink">{a.name}</span>
                <span className="tabular-nums">
                  {fmtH(a.hours)} · {Math.round((a.hours / total) * 100)}%
                </span>
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
