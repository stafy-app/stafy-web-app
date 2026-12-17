import { useState } from 'react'
import { ChartTip } from '@stafy/components/ui/ChartTip'
import { fmtH } from '@stafy/utils/format'
import { dayLabel } from '@stafy/utils/period'

interface HoursByDayBarsProps {
  /** Hours per day of the month, index 0 = day 1. */
  daily: number[]
  year: number
  month: number
  /** Day of month of today, or 0 for a finished month. */
  today: number
}

const HEIGHT = 170

/** One bar per day with an hour axis; today is solid, days to come are faint, weekends dim. Scrub for a day. */
export function HoursByDayBars({ daily, year, month, today }: HoursByDayBarsProps) {
  const [hi, setHi] = useState<number | null>(null)
  const max = Math.max(1, ...daily)
  const mag = Math.pow(10, Math.floor(Math.log10(max)))
  const step = max <= 8 ? 2 : max <= 16 ? 4 : max / mag > 5 ? 2 * mag : mag
  const top = Math.ceil(max / step) * step
  const ticks: number[] = []
  for (let v = 0; v <= top + 1e-9; v += step) ticks.push(v)
  const n = daily.length
  const gap = n > 20 ? 'gap-[3px]' : 'gap-2.5'

  const scrub = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setHi(Math.max(0, Math.min(n - 1, Math.floor(((e.clientX - r.left) / r.width) * n))))
  }

  return (
    <div className="grid grid-cols-[36px_1fr] gap-2" role="img" aria-label={daily.map((h, i) => `${i + 1}: ${fmtH(h)}`).join(', ')}>
      <div className="relative" style={{ height: HEIGHT }}>
        {ticks.map((t) => (
          <span key={t} className="absolute right-0 translate-y-1/2 text-[11px] tabular-nums text-ink-muted" style={{ bottom: `${(t / top) * 100}%` }}>
            {t}h
          </span>
        ))}
      </div>
      <div>
        <div className="chart-glow relative cursor-crosshair touch-pan-y" style={{ height: HEIGHT }} onPointerMove={scrub} onPointerDown={scrub} onPointerLeave={() => setHi(null)}>
          {ticks.map((t) => (
            <div key={t} aria-hidden="true" className={`absolute inset-x-0 border-t ${t ? 'border-dashed' : ''} border-line-soft`} style={{ bottom: `${(t / top) * 100}%` }} />
          ))}
          <div className={`absolute inset-0 flex items-end px-0.5 ${gap}`}>
            {daily.map((h, i) => {
              const day = i + 1
              const on = i === hi || day === today
              return (
                <span key={day} className="flex h-full flex-1 items-end justify-center">
                  <span
                    className={`grow-y w-full max-w-9 rounded-t-[4px] transition-[height,background-color] duration-300 motion-reduce:transition-none ${on ? 'bg-primary' : today && day > today ? 'bg-primary/35' : 'bg-primary/70'}`}
                    style={{ height: h > 0 ? `${Math.max(2, (h / top) * 100)}%` : 0, animationDelay: `${120 + i * 12}ms` }}
                  />
                </span>
              )
            })}
          </div>
          {hi !== null && (
            <ChartTip x={((hi + 0.5) / n) * 100} y={Math.max(-12, HEIGHT - (daily[hi] / top) * HEIGHT - 62)}>
              <div className="text-ink-muted">{dayLabel(year, month, hi + 1)}</div>
              <div className="font-bold tabular-nums">{daily[hi] > 0 ? fmtH(daily[hi]) : 'Nimic pontat'}</div>
            </ChartTip>
          )}
        </div>
        <div className={`flex px-0.5 pt-1.5 ${gap}`}>
          {daily.map((_, i) => {
            const day = i + 1
            const wd = new Date(year, month - 1, day).getDay()
            const show = day === 1 || day % 5 === 0 || day === today
            return (
              <span
                key={day}
                className={`flex-1 whitespace-nowrap text-center text-[11px] tabular-nums ${day === today ? 'font-bold text-ink' : 'text-ink-muted'} ${wd === 0 || wd === 6 ? 'opacity-50' : ''}`}
              >
                {show ? day : ''}
              </span>
            )
          })}
        </div>
      </div>
    </div>
  )
}
