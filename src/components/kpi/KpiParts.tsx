import { ChevronRight } from 'lucide-react'
import { useId, useState } from 'react'
import type { PointerEvent, ReactNode } from 'react'
import type { ElementType } from 'react'
import { Avatar } from '@stafy/components/ui/Avatar'
import { DeltaTag } from '@stafy/components/ui/DeltaTag'
import { useCountUp } from '@stafy/hooks/useCountUp'
import { getActivityColor } from '@stafy/utils/activityColor'
import { fmtH, hoursFmt, money0 } from '@stafy/utils/format'
import { dayLabel } from '@stafy/utils/period'
import { payCurve, payScrub, type PayCurve } from '@stafy/components/kpi/payCurve'

/** What a card shows while the pointer scrubs its mini chart: the figure under the cursor and a caption. */
export interface Scrub {
  value: number
  caption: string
  unit?: string
  decimals?: number
}

const num = (n: number, decimals = 0) => n.toLocaleString('ro-RO', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })

interface KpiShellProps {
  label: string
  /** Hero figure: a number counts up to its value, a string (e.g. "—") shows as is. */
  value: number | string
  unit?: string
  decimals?: number
  /** Next to the figure, hidden while scrubbing. */
  delta?: ReactNode
  /** Footnote under the chart; replaced by the scrub caption while scrubbing. */
  foot: string
  scrub?: Scrub | null
  /** The mini chart, pinned to the bottom. */
  children?: ReactNode
  /** A button when given. */
  onClick?: () => void
  accent?: boolean
}

/** One key-figure card: label, big figure, mini chart, footnote. Soft light follows the cursor; clickable ones lift. */
export function KpiShell({ label, value, unit, decimals = 0, delta, foot, scrub, children, onClick, accent }: KpiShellProps) {
  const counted = useCountUp(typeof value === 'number' ? value : 0, 600)
  const shown = scrub ? num(scrub.value, scrub.decimals ?? decimals) : typeof value === 'number' ? num(counted, decimals) : value
  const Tag: ElementType = onClick ? 'button' : 'div'
  const spot = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return (
    <Tag
      {...(onClick ? { type: 'button', onClick } : {})}
      onPointerMove={spot}
      className={`group spotlight flex min-h-[132px] min-w-0 flex-col gap-1 rounded-lg border px-4 pb-3 pt-3.5 text-left ${
        accent
          ? 'border-primary/15 bg-[linear-gradient(165deg,color-mix(in_srgb,var(--color-primary)_5%,var(--color-surface))_0%,var(--color-surface)_55%)] [--spot-color:var(--color-primary)] [--spot-pct:6%]'
          : 'border-line-soft bg-surface'
      } ${onClick && accent ? 'hover:border-primary/30' : ''} ${onClick && !accent ? 'hover:border-[color-mix(in_srgb,var(--color-ink)_14%,var(--color-line-soft))]' : ''} ${
        onClick
          ? 'cursor-pointer transition-[transform,box-shadow,border-color] duration-[220ms] ease-[var(--ease-out)] hover:-translate-y-px hover:shadow-hover motion-reduce:transition-none'
          : ''
      }`}
    >
      <span className="flex items-center gap-1.5 text-[12.5px] font-semibold text-ink-muted">
        <span className="truncate">{label}</span>
        {onClick && <ChevronRight aria-hidden="true" className="hover-reveal ml-auto size-3.5 group-hover:opacity-100 group-focus-visible:opacity-100" />}
      </span>
      <span className="flex flex-wrap items-baseline gap-x-1.5">
        <span className="text-[27px] font-bold leading-[1.1] tracking-[-0.03em] tabular-nums text-ink">{shown}</span>
        {(scrub?.unit ?? unit) && <span className="text-[13px] font-semibold text-ink-soft">{scrub?.unit ?? unit}</span>}
        {delta && !scrub && <span className="ml-auto self-center">{delta}</span>}
      </span>
      <span className="mt-auto block pt-2">{children}</span>
      <span
        key={scrub ? 's' : 'f'}
        className={`mt-1.5 block min-h-4 truncate text-xs tabular-nums ${scrub ? 'font-semibold text-ink-soft motion-safe:animate-[fade-in_160ms_ease-out]' : 'text-ink-muted'}`}
      >
        {scrub ? scrub.caption : foot}
      </span>
    </Tag>
  )
}

/** Pointer position over a chart -> index of the nearest of `n` points (`edge`: points sit on the edges, else in the middle of n slots). */
const indexAt = (e: PointerEvent<HTMLElement>, n: number, edge: boolean) => {
  const r = e.currentTarget.getBoundingClientRect()
  const f = (e.clientX - r.left) / r.width
  return Math.max(0, Math.min(n - 1, edge ? Math.round(f * (n - 1)) : Math.floor(f * n)))
}

interface ScrubAreaProps {
  n: number
  /** Points on the edges (a line) rather than slots (bars). */
  edge?: boolean
  onIndex: (i: number | null) => void
  className?: string
  children: ReactNode
}

/** Pointer scrubbing over a mini chart. Clicks stop here so scrubbing a clickable card does not open it. */
function ScrubArea({ n, edge = false, onIndex, className = '', children }: ScrubAreaProps) {
  const move = (e: PointerEvent<HTMLElement>) => onIndex(indexAt(e, n, edge))
  return (
    <span
      aria-hidden="true"
      className={`block cursor-crosshair touch-pan-y ${className}`}
      onClick={(e) => e.stopPropagation()}
      onPointerMove={move}
      onPointerDown={move}
      onPointerLeave={() => onIndex(null)}
    >
      {children}
    </span>
  )
}

/** Smooth monotone path through points (never overshoots them). */
function smoothPath(pts: [number, number][]): string {
  const n = pts.length
  if (n === 0) return ''
  if (n === 1) return `M${pts[0][0]},${pts[0][1]}`
  const dx: number[] = []
  const m: number[] = []
  const t = Array<number>(n).fill(0)
  for (let i = 0; i < n - 1; i++) {
    dx[i] = pts[i + 1][0] - pts[i][0]
    m[i] = (pts[i + 1][1] - pts[i][1]) / dx[i]
  }
  t[0] = m[0]
  t[n - 1] = m[n - 2]
  for (let i = 1; i < n - 1; i++) {
    t[i] = m[i - 1] * m[i] <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i])
  }
  let d = `M${pts[0][0]},${pts[0][1]}`
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3
    d += ` C${pts[i][0] + h},${pts[i][1] + t[i] * h} ${pts[i + 1][0] - h},${pts[i + 1][1] - t[i + 1] * h} ${pts[i + 1][0]},${pts[i + 1][1]}`
  }
  return d
}

interface MonthProps {
  year: number
  month: number
}

const AREA_H = 40

interface CumulativeChartProps {
  curve: PayCurve
  height: number
  hi: number | null
  onIndex: (i: number | null) => void
}

/** The cumulative curve: draws itself, dashed projection to month end, pulse on today, scrub for any day. */
export function CumulativeChart({ curve, height, hi, onIndex }: CumulativeChartProps) {
  const gid = useId()
  const { total, cumulative, last, gross, projected, isCurrent, today } = curve
  const max = Math.max(...cumulative.slice(0, last + 1), projected, 1)
  const X = (i: number) => (total <= 1 ? 50 : (i / (total - 1)) * 100)
  const Y = (v: number) => height - 3 - (v / max) * (height - 10)
  const line = smoothPath(cumulative.slice(0, last + 1).map((v, i) => [X(i), Y(v)]))
  const area = line ? `${line} L${X(last)},${height} L${X(0)},${height} Z` : ''
  const scrubbing = hi !== null && !(hi > last && !projected)
  const dot = (left: string, top: number, cls: string) => <span aria-hidden="true" className={`absolute size-1.5 rounded-full ${cls}`} style={{ left, top: top - 3 }} />

  return (
    <ScrubArea n={total} edge onIndex={onIndex} className="chart-glow relative">
      <svg width="100%" height={height} viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" className="block overflow-visible">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.16" />
            <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {area && <path d={area} fill={`url(#${gid})`} className="fade-soft [animation-delay:150ms]" />}
        {projected > 0 && (
          <path d={smoothPath([[X(last), Y(gross)], [X(total - 1), Y(projected)]])} fill="none" stroke="var(--color-primary)" strokeWidth="1.5" strokeDasharray="2 4" strokeLinecap="round" opacity="0.5" vectorEffect="non-scaling-stroke" />
        )}
        {line && <path d={line} pathLength="1" fill="none" stroke="var(--color-primary)" strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="draw [animation-duration:650ms]" />}
        {hi !== null && <line x1={X(hi)} x2={X(hi)} y1="0" y2={height} stroke="var(--color-ink-muted)" strokeWidth="1" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" opacity="0.7" />}
      </svg>
      {hi === null && isCurrent && last >= 0 && last === today - 1 && (
        <span aria-hidden="true" className="absolute size-0" style={{ left: `${X(last)}%`, top: Y(gross) }}>
          <span className="absolute -left-[3px] -top-[3px] size-1.5 rounded-full bg-primary motion-safe:animate-[dot-pulse_3s_ease-out_800ms_infinite]" />
          <span className="absolute -left-[3px] -top-[3px] size-1.5 rounded-full bg-primary ring-2 ring-surface" />
        </span>
      )}
      {hi === null && projected > 0 && dot(`calc(${X(total - 1)}% - 3px)`, Y(projected), 'opacity-70 ring-[1.5px] ring-inset ring-primary')}
      {hi !== null && scrubbing && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute size-2.5 rounded-full ring-2 ring-surface outline-[1.5px] outline-primary ${hi <= last ? 'bg-primary' : 'bg-surface'}`}
          style={{ left: `calc(${X(hi)}% - 5px)`, top: Y(curve.valueAt(hi)) - 5 }}
        />
      )}
    </ScrubArea>
  )
}

interface PayKpiProps extends MonthProps {
  /** Shown figure (may include a bonus the daily series does not). */
  pay: number
  /** Gross per day of the month, index 0 = day 1. */
  daily: number[]
  /** Last day with data to draw (today for the current month). */
  today: number
  isCurrent: boolean
  onClick?: () => void
}

/** "De plată (brut)": the cumulative curve in a key-figure card. */
export function PayKpi({ pay, daily, today, isCurrent, year, month, onClick }: PayKpiProps) {
  const [hi, setHi] = useState<number | null>(null)
  const curve = payCurve(daily, today, isCurrent)
  return (
    <KpiShell
      label="De plată (brut)"
      value={pay}
      unit="RON"
      scrub={payScrub(curve, hi, year, month)}
      foot={curve.projected > 0 ? `~${money0.format(curve.projected)} RON estimat la final de lună` : isCurrent ? 'Luna în curs' : 'Lună încheiată'}
      onClick={onClick}
      accent
    >
      <CumulativeChart curve={curve} height={AREA_H} hi={hi} onIndex={setHi} />
    </KpiShell>
  )
}

interface HoursKpiProps extends MonthProps {
  hours: number
  /** Hours per day of the month, index 0 = day 1. */
  daily: number[]
  /** Change vs the previous month, in hours; hidden at 0 or when omitted. */
  delta?: number
  foot: string
  onClick?: () => void
}

/** "Ore lucrate": one bar per day that grows in; scrub to read a day, the others dim. */
export function HoursKpi({ hours, daily, delta = 0, foot, year, month, onClick }: HoursKpiProps) {
  const [hi, setHi] = useState<number | null>(null)
  const max = Math.max(...daily, 1)
  const scrub: Scrub | null = hi === null ? null : { value: daily[hi], unit: 'h', decimals: 1, caption: `${dayLabel(year, month, hi + 1)}${daily[hi] ? '' : ' · fără pontaje'}` }
  return (
    <KpiShell
      label="Ore lucrate"
      value={hours}
      unit="h"
      decimals={1}
      delta={delta !== 0 && <DeltaTag up={delta > 0} title="Față de luna precedentă">{hoursFmt.format(Math.abs(delta))}h</DeltaTag>}
      scrub={scrub}
      foot={foot}
      onClick={onClick}
    >
      <ScrubArea n={daily.length} onIndex={setHi} className="flex h-10 items-end gap-px">
        {daily.map((h, i) => (
          <span
            key={i}
            className={`grow-y min-w-0 flex-1 rounded-t-[2px] transition-[opacity,background-color] duration-150 motion-reduce:transition-none ${i === hi ? 'bg-primary' : h ? 'bg-primary/70' : 'bg-line-soft'}`}
            style={{ height: h ? `${Math.max(10, (h / max) * 100)}%` : 3, animationDelay: `${i * 8}ms`, opacity: hi !== null && hi !== i ? 0.5 : 1 }}
          />
        ))}
      </ScrubArea>
    </KpiShell>
  )
}

interface RateKpiProps {
  avg: number
  mix: { id: number; name: string; hours: number; gross: number }[]
  foot: string
  onClick?: () => void
}

/** "Tarif mediu": RON/h with a segmented activity mix; scrub a segment for that activity's rate and share. */
export function RateKpi({ avg, mix, foot, onClick }: RateKpiProps) {
  const [hi, setHi] = useState<number | null>(null)
  const total = mix.reduce((s, a) => s + a.hours, 0)
  const pick = (i: number | null) => setHi(i)
  const a = hi === null ? null : mix[hi]
  const scrub: Scrub | null = a ? { value: Math.round(a.gross / a.hours), unit: 'RON/h', caption: `${a.name} · ${fmtH(a.hours)} · ${Math.round((a.hours / total) * 100)}%` } : null
  return (
    <KpiShell label="Tarif mediu" value={avg || '—'} unit="RON/h" scrub={scrub} foot={foot} onClick={onClick}>
      <span className="block" onClick={(e) => e.stopPropagation()} onPointerLeave={() => pick(null)}>
        <span className="mb-2 flex h-2 gap-[3px]" aria-hidden="true">
          {mix.map((m, i) => (
            <span
              key={m.id}
              onPointerEnter={() => pick(i)}
              onPointerDown={() => pick(i)}
              className={`grow-y cursor-crosshair rounded-full transition-[opacity,transform] duration-200 motion-reduce:transition-none ${i === hi ? 'scale-y-125' : ''}`}
              style={{ flex: `${m.hours} 1 0`, background: getActivityColor(m.id), opacity: hi !== null && hi !== i ? 0.45 : 1 }}
            />
          ))}
        </span>
        <span className="flex flex-wrap gap-x-3 text-xs text-ink-soft">
          {mix.map((m, i) => (
            <span key={m.id} onPointerEnter={() => pick(i)} className={`inline-flex items-center gap-1.5 transition-opacity duration-150 motion-reduce:transition-none ${hi !== null && hi !== i ? 'opacity-45' : ''}`}>
              <span className="size-1.5 rounded-full" style={{ background: getActivityColor(m.id) }} />
              {m.name} <b className="font-semibold text-ink">{Math.round(m.gross / m.hours)}</b>
            </span>
          ))}
        </span>
      </span>
    </KpiShell>
  )
}

interface DaysKpiProps extends MonthProps {
  /** Hours per day of the month, index 0 = day 1. */
  daily: number[]
  /** Last day that has happened (the month's length for a finished month). */
  today: number
  foot: string
  onClick?: () => void
}

/** "Zile lucrate": the month as small squares, filled for worked days, dim for days to come; scrub for a day. */
export function DaysKpi({ daily, today, year, month, foot, onClick }: DaysKpiProps) {
  const [hi, setHi] = useState<number | null>(null)
  const worked = daily.filter((h) => h > 0).length
  const max = Math.max(...daily, 1)
  const scrub: Scrub | null =
    hi === null ? null : { value: daily[hi], unit: 'h', decimals: 1, caption: `${dayLabel(year, month, hi + 1)}${daily[hi] ? '' : hi >= today ? ' · încă n-a venit' : ' · n-a lucrat'}` }
  return (
    <KpiShell label="Zile lucrate" value={worked} scrub={scrub} foot={foot} onClick={onClick}>
      <span className="flex flex-wrap gap-[3px]" onClick={(e) => e.stopPropagation()} onPointerLeave={() => setHi(null)} aria-hidden="true">
        {daily.map((h, i) => (
          <span
            key={i}
            onPointerEnter={() => setHi(i)}
            onPointerDown={() => setHi(i)}
            className={`grow-y size-[9px] cursor-crosshair rounded-[2px] transition-shadow duration-150 motion-reduce:transition-none ${
              h > 0 ? 'bg-primary' : i < today ? 'bg-surface-2 ring-1 ring-line-soft' : 'bg-surface-2/50'
            } ${i === hi ? 'outline-[1.5px] outline-primary' : ''}`}
            style={{ animationDelay: `${i * 8}ms`, opacity: h > 0 ? 0.35 + (h / max) * 0.65 : 1 }}
          />
        ))}
      </span>
    </KpiShell>
  )
}

interface PeopleKpiProps {
  onClick?: () => void
  people: { id: number; firstName?: string | null; lastName?: string | null; name: string; hours: number }[]
  count: number
  foot: string
}

const MAX_AVATARS = 6

/** "Angajați": overlapping avatars that open up on hover, green ring = clocked this month; scrub a person for their hours. */
export function PeopleKpi({ people, count, foot, onClick }: PeopleKpiProps) {
  const [hi, setHi] = useState<number | null>(null)
  const p = people.find((x) => x.id === hi)
  const scrub: Scrub | null = p ? { value: p.hours, unit: 'h', decimals: 1, caption: p.hours ? p.name : `${p.name} · nu a pontat` } : null
  return (
    <KpiShell label="Angajați" value={count} scrub={scrub} foot={foot} onClick={onClick}>
      <span className="group/ppl flex items-center" onPointerLeave={() => setHi(null)}>
        {people.slice(0, MAX_AVATARS).map((x, i) => (
          <span
            key={x.id}
            onPointerEnter={() => setHi(x.id)}
            onPointerDown={() => setHi(x.id)}
            className={`item-in relative rounded-full bg-surface p-0.5 transition-[margin] duration-200 motion-reduce:transition-none ${i ? '-ml-2 group-hover/ppl:-ml-0.5' : ''} ${x.hours ? 'ring-2 ring-success' : 'ring-1 ring-line'}`}
            style={{ animationDelay: `${i * 40}ms`, zIndex: hi === x.id ? 20 : MAX_AVATARS - i }}
          >
            <Avatar firstName={x.firstName} lastName={x.lastName} size={26} />
          </span>
        ))}
        {people.length > MAX_AVATARS && <span className="ml-1.5 text-xs text-ink-muted">+{people.length - MAX_AVATARS}</span>}
      </span>
    </KpiShell>
  )
}
