import { useEffect, useRef, useState } from 'react'
import { InfoTip } from '@stafy/components/ui/InfoTip'
import { Segmented } from '@stafy/components/ui/Segmented'
import { Skeleton, SkeletonView } from '@stafy/components/ui/Skeleton'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'
import { getErrorMessage } from '@stafy/services/apiErrors'
import { monthLabel, monthShort, type Period } from '@stafy/utils/period'
import { ChartTip } from '@stafy/components/ui/ChartTip'
import { useCompanyEvolution } from '@stafy/features/dashboard/hooks/useDashboard'
import { CARD, CARD_HEAD, CARD_SUB, CARD_TITLE } from '@stafy/components/ui/Card'
import { fmtH, fmtRon, money0 } from '@stafy/utils/format'

interface EvolutionCardProps {
  period: Period
  onSelect: (period: Period) => void
}

type Metric = 'gross' | 'hours'
type Range = '6' | '12'
const HEIGHT = 190
const PAD = { l: 48, r: 16, t: 12, b: 26 }

/** Smooth path through the points (horizontal tangents, so it never overshoots). */
function curve(points: [number, number][]): string {
  return points
    .map(([x, y], i) => {
      if (i === 0) return `M${x},${y}`
      const [px, py] = points[i - 1]
      const mx = (px + x) / 2
      return `C${mx},${py} ${mx},${y} ${x},${y}`
    })
    .join(' ')
}

/** Company-wide figure per month, ending at the selected month; clicking a point opens that month. */
export function EvolutionCard({ period, onSelect }: EvolutionCardProps) {
  const [metric, setMetric] = useState<Metric>('gross')
  const [range, setRange] = useState<Range>('6')
  const [hi, setHi] = useState<number | null>(null)
  const [width, setWidth] = useState(600)
  const box = useRef<HTMLDivElement>(null)
  const query = useCompanyEvolution(period.year, period.month, Number(range))

  useEffect(() => {
    const el = box.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(240, Math.round(entry.contentRect.width))))
    observer.observe(el)
    return () => observer.disconnect()
  }, [query.data])

  const data = (query.data?.data ?? []).map((p) => ({
    year: p.year,
    month: p.month,
    value: metric === 'gross' ? parseFloat(p.gross) : p.total_hours,
    tick: monthShort(p.year, p.month),
    label: monthLabel(p.year, p.month),
  }))
  const format = (v: number) => (metric === 'gross' ? fmtRon(v) : fmtH(v))
  const axis = (v: number) => (metric === 'gross' ? (v >= 1000 ? `${money0.format(v / 1000)}k` : money0.format(v)) : `${money0.format(v)}h`)

  const iw = width - PAD.l - PAD.r
  const ih = HEIGHT - PAD.t - PAD.b
  const max = Math.max(1, ...data.map((d) => d.value))
  const mag = Math.pow(10, Math.floor(Math.log10(max)))
  const step = max / mag > 5 ? 2 * mag : max / mag > 2 ? mag : mag / 2
  const top = Math.ceil(max / step) * step
  const ticks: number[] = []
  for (let v = 0; v <= top + 1e-9; v += step) ticks.push(v)
  const x = (i: number) => PAD.l + (data.length === 1 ? iw / 2 : (iw * i) / (data.length - 1))
  const y = (v: number) => PAD.t + ih - (v / top) * ih
  const path = curve(data.map((d, i) => [x(i), y(d.value)]))
  const area = data.length ? `${path} L${x(data.length - 1)},${PAD.t + ih} L${x(0)},${PAD.t + ih} Z` : ''
  const selected = data.length - 1
  const pick = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setHi(Math.max(0, Math.min(data.length - 1, Math.round(((e.clientX - r.left - PAD.l) / iw) * (data.length - 1)))))
  }
  const h = hi !== null ? data[hi] : null
  const prev = hi ? data[hi - 1] : null
  const delta = h && prev && prev.value > 0 ? Math.round(((h.value - prev.value) / prev.value) * 100) : null

  return (
    <section className={`${CARD} min-w-0`}>
      <div className={CARD_HEAD}>
        <div>
          <h2 className={`${CARD_TITLE} flex items-center gap-1.5`}>
            Evoluție
            <InfoTip text="Brut include bonusurile lunii. Apasă pe un punct ca să deschizi luna." />
          </h2>
          <p className={CARD_SUB}>Ultimele {range} luni · toată echipa</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented<Metric> label="Valoare" value={metric} onChange={setMetric} options={[{ value: 'gross', label: 'Brut' }, { value: 'hours', label: 'Ore' }]} />
          <Segmented<Range> label="Interval" value={range} onChange={setRange} options={[{ value: '6', label: '6 luni' }, { value: '12', label: '12 luni' }]} />
        </div>
      </div>
      <div className="px-5 pb-4 pt-4">
        {query.isLoading && (
          <SkeletonView label="Se încarcă evoluția…">
            <Skeleton className="h-[200px] w-full" />
          </SkeletonView>
        )}
        {query.isError && !query.data && (
          <QueryFeedback kind="error" message={getErrorMessage(query.error, 'Nu am putut încărca evoluția.')} onRetry={() => void query.refetch()} isRetrying={query.isFetching} />
        )}
        {query.data && (
          <div
            ref={box}
            className="chart-glow relative touch-pan-y"
            onPointerMove={pick}
            onPointerDown={pick}
            onPointerLeave={() => setHi(null)}
            onClick={() => h && onSelect({ year: h.year, month: h.month })}
          >
            <svg key={`${metric}-${range}`} width={width} height={HEIGHT} role="img" aria-label={data.map((d) => `${d.label}: ${format(d.value)}`).join(', ')} className="block cursor-pointer overflow-visible">
              <defs>
                <linearGradient id="co-evo-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" />
                </linearGradient>
              </defs>
              {ticks.map((t) => (
                <g key={t}>
                  <line x1={PAD.l} x2={width - PAD.r} y1={y(t)} y2={y(t)} stroke="var(--color-line-soft)" strokeDasharray={t ? '3 4' : undefined} />
                  <text x={PAD.l - 10} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--color-ink-muted)">{axis(t)}</text>
                </g>
              ))}
              {data.map((d, i) => (
                <text key={`${d.year}-${d.month}`} x={x(i)} y={HEIGHT - 6} textAnchor="middle" fontSize="11" fontWeight={i === selected || i === hi ? 700 : 500} fill={i === selected || i === hi ? 'var(--color-ink)' : 'var(--color-ink-muted)'}>
                  {d.tick}
                </text>
              ))}
              <path d={area} fill="url(#co-evo-fill)" className="fade-soft [animation-delay:250ms]" />
              <path d={path} pathLength="1" fill="none" stroke="var(--color-primary)" strokeWidth="2.25" strokeLinejoin="round" strokeLinecap="round" className="draw" />
              {data.map((d, i) => (
                <circle key={`${d.year}-${d.month}`} className="pop" style={{ animationDelay: `${300 + i * 60}ms` }} cx={x(i)} cy={y(d.value)} r={i === selected ? 5 : 3.25} fill={i === selected ? 'var(--color-primary)' : 'var(--color-surface)'} stroke="var(--color-primary)" strokeWidth="2" />
              ))}
              {h && <line x1={x(hi!)} x2={x(hi!)} y1={PAD.t} y2={PAD.t + ih} stroke="var(--color-ink-muted)" strokeDasharray="2 3" opacity="0.6" />}
            </svg>
            {h && (
              <ChartTip x={(x(hi!) / width) * 100} y={Math.max(-10, y(h.value) - 74)}>
                <div className="text-ink-muted">{h.label}</div>
                <div className="flex items-baseline gap-2">
                  <strong className="text-sm tabular-nums">{format(h.value)}</strong>
                  {delta !== null && (
                    <span className={`text-[11.5px] font-bold tabular-nums ${delta >= 0 ? 'text-success' : 'text-error'}`}>
                      {delta >= 0 ? '↑' : '↓'} {Math.abs(delta)}%
                    </span>
                  )}
                </div>
                {hi !== selected && <div className="mt-0.5 text-[11px] text-ink-muted">Clic ca să deschizi luna</div>}
              </ChartTip>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
