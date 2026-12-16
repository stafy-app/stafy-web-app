import { useState } from 'react'
import { CARD, CARD_HEAD, CARD_SUB, CARD_TITLE } from '@stafy/components/ui/Card'
import { ChartTip } from '@stafy/components/ui/ChartTip'
import { fmtH } from '@stafy/utils/format'

interface HeatmapCardProps {
  /** 7 rows (Monday first) x 24 hour columns of hours worked. */
  grid: number[][]
  monthLabel: string
}

const DAYS = ['Lun', 'Mar', 'Mie', 'Joi', 'Vin', 'Sâm', 'Dum']
const DAYS_LONG = ['Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă', 'Duminică']
const pad2 = (n: number) => String(n).padStart(2, '0')

/** Weekday x hour of the day, pooled over the month. The visible hours widen when entries fall outside 07-21. */
export function HeatmapCard({ grid, monthLabel }: HeatmapCardProps) {
  const [hi, setHi] = useState<{ d: number; h: number; x: number; y: number } | null>(null)
  const used = grid.flatMap((row) => row.map((v, h) => (v > 0 ? h : -1))).filter((h) => h >= 0)
  const from = Math.min(7, ...used)
  const to = Math.max(21, ...used.map((h) => h + 1))
  const hours = Array.from({ length: to - from }, (_, i) => from + i)
  const max = Math.max(0.0001, ...grid.flat())
  const total = grid.flat().reduce((a, b) => a + b, 0)
  const dayTotals = grid.map((row) => row.reduce((a, b) => a + b, 0))
  const busiest = dayTotals.indexOf(Math.max(...dayTotals))
  let peak = from
  let peakValue = -1
  for (const h of hours) {
    const sum = grid.reduce((s, row) => s + row[h], 0)
    if (sum > peakValue) {
      peakValue = sum
      peak = h
    }
  }

  const enter = (d: number, h: number, e: React.PointerEvent<HTMLSpanElement>) => {
    const box = e.currentTarget.closest('[data-heat]')!.getBoundingClientRect()
    const cell = e.currentTarget.getBoundingClientRect()
    setHi({ d, h, x: ((cell.left - box.left + cell.width / 2) / box.width) * 100, y: cell.top - box.top - 46 })
  }

  return (
    <section className={`${CARD} flex min-w-0 flex-col`}>
      <div className={CARD_HEAD}>
        <div>
          <h2 className={CARD_TITLE}>Programul echipei</h2>
          <p className={CARD_SUB}>{monthLabel} · ore pontate pe zile și intervale</p>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2.5 px-5 pb-4 pt-4">
        <div data-heat data-glow="ink" className="chart-glow relative" onPointerLeave={() => setHi(null)}>
          <div className="grid items-center gap-[3px]" style={{ gridTemplateColumns: `30px repeat(${hours.length}, minmax(0, 1fr))` }}>
            {DAYS.map((day, d) => (
              <div key={day} className="contents">
                <span className={`text-[11px] transition-colors duration-150 motion-reduce:transition-none ${hi?.d === d ? 'font-bold text-ink' : 'text-ink-muted'}`}>{day}</span>
                {hours.map((h, j) => {
                  const v = grid[d][h]
                  const on = hi?.d === d && hi.h === h
                  return (
                    <span
                      key={h}
                      onPointerEnter={(e) => enter(d, h, e)}
                      onPointerDown={(e) => enter(d, h, e)}
                      className={`fade-soft h-[18px] cursor-crosshair rounded-[4px] transition-transform motion-reduce:transition-none ${on ? 'relative z-[1] scale-110 ring-[1.5px] ring-ink' : ''}`}
                      style={{ animationDelay: `${80 + j * 22}ms`, background: v > 0 ? `color-mix(in srgb, var(--color-primary) ${Math.round(18 + (v / max) * 82)}%, var(--color-surface-2))` : 'var(--color-surface-2)' }}
                    />
                  )
                })}
              </div>
            ))}
            <span />
            {hours.map((h) => (
              <span key={h} className={`text-center text-[10px] tabular-nums transition-colors duration-150 motion-reduce:transition-none ${hi?.h === h ? 'font-bold text-ink' : 'text-ink-muted'}`}>
                {h % 3 === 0 || hi?.h === h ? h : ''}
              </span>
            ))}
          </div>
          {hi && (
            <ChartTip x={hi.x} y={hi.y}>
              <div className="text-ink-muted">
                {DAYS_LONG[hi.d]} · {pad2(hi.h)}:00–{pad2(hi.h + 1)}:00
              </div>
              <strong className="tabular-nums">{grid[hi.d][hi.h] > 0 ? `${fmtH(grid[hi.d][hi.h])} pontate` : 'Nimic pontat'}</strong>
            </ChartTip>
          )}
        </div>
        <div className="mt-auto flex flex-wrap justify-between gap-3 text-xs text-ink-muted">
          {total > 0 ? (
            <>
              <span>
                Cele mai multe ore: <strong className="text-ink">{DAYS_LONG[busiest].toLowerCase()}</strong>
              </span>
              <span>
                Interval de vârf: <strong className="text-ink">{pad2(peak)}:00–{pad2(peak + 1)}:00</strong>
              </span>
            </>
          ) : (
            <span>Nicio oră pontată în luna aceasta.</span>
          )}
        </div>
      </div>
    </section>
  )
}
