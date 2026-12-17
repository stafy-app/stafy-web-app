import { ChevronRight } from 'lucide-react'
import { useState, type PointerEvent } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { DeltaTag } from '@stafy/components/ui/DeltaTag'
import { CumulativeChart } from '@stafy/components/kpi/KpiParts'
import { payCurve, payScrub } from '@stafy/components/kpi/payCurve'
import { useCountUp } from '@stafy/hooks/useCountUp'
import { useMediaQuery } from '@stafy/hooks/useMediaQuery'
import { CARD_PLAIN } from '@stafy/components/ui/Card'
import { fmtH, money0 } from '@stafy/utils/format'
import { monthLabel, monthShort, type Period } from '@stafy/utils/period'

interface BalanceHeroProps extends Period {
  /** Gross per day of the month, index 0 = day 1. */
  daily: number[]
  today: number
  isCurrent: boolean
  hours: number
  workedDays: number
  /** Weekdays elapsed so far in the month. */
  elapsed: number
  /** Distinct activity rates, to show the span next to the average. */
  rates: number[]
  prev: Period & { gross: number }
  onHours: () => void
}

const STAT = 'group flex min-w-0 flex-col items-start rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-ink/[0.04] focus-visible:bg-ink/[0.04] motion-reduce:transition-none'

/** "Bank balance" card of Acasă: the month's gross, its cumulative curve (scrub any day) and three supporting figures. */
export function BalanceHero({ year, month, daily, today, isCurrent, hours, workedDays, elapsed, rates, prev, onHours }: BalanceHeroProps) {
  const navigate = useNavigate()
  const phone = useMediaQuery('(max-width: 767px)')
  const [hi, setHi] = useState<number | null>(null)
  const curve = payCurve(daily, today, isCurrent)
  const gross = curve.gross
  const counted = useCountUp(Math.round(gross), 700)
  const scrub = payScrub(curve, hi, year, month)
  const delta = prev.gross > 0 ? Math.round(((gross - prev.gross) / prev.gross) * 100) : null
  const name = monthLabel(year, month).split(' ')[0].toLowerCase()
  const caption = scrub
    ? scrub.caption
    : curve.projected > 0
      ? `~${money0.format(curve.projected)} RON estimat la final de lună`
      : isCurrent
        ? 'Luna în curs'
        : 'Lună încheiată'
  const spot = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  const avg = hours ? Math.round(gross / hours) : 0
  const lo = rates.length ? Math.round(Math.min(...rates)) : 0
  const hiRate = rates.length ? Math.round(Math.max(...rates)) : 0
  const stats = [
    { label: 'Ore lucrate', value: fmtH(hours), sub: workedDays ? `~${fmtH(hours / workedDays)} pe zi` : 'nimic pontat', onClick: onHours },
    { label: 'Zile lucrate', value: String(workedDays), sub: `din ${elapsed} lucrătoare`, onClick: () => void navigate({ to: '/me/history' }) },
    { label: 'Tarif mediu', value: avg ? `${avg} RON/h` : '—', sub: rates.length > 1 ? `${lo}–${hiRate} RON/h` : rates.length ? 'o activitate' : 'fără tarif', onClick: () => void navigate({ to: '/me/rates' }) },
  ]

  return (
    <section data-tour="balance" aria-label={`Câștigat în ${name}: ${money0.format(gross)} RON brut`} onPointerMove={spot}
      className={`${CARD_PLAIN} spotlight bg-[linear-gradient(165deg,color-mix(in_srgb,var(--color-primary)_6%,var(--color-surface))_0%,var(--color-surface)_60%)] [--spot-color:var(--color-primary)] [--spot-pct:6%]`}
    >
      <div className="px-4 pt-4 md:px-5.5 md:pt-5">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-semibold text-ink-muted">
            Câștigat în {name} <span className="font-medium">· brut</span>
          </span>
          {delta !== null && (
            <span className="ml-auto">
              <DeltaTag up={delta >= 0} title={`Față de ${monthShort(prev.year, prev.month)}`}>
                {Math.abs(delta)}% <span className="font-medium opacity-80">vs {monthShort(prev.year, prev.month).toLowerCase()}</span>
              </DeltaTag>
            </span>
          )}
        </div>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="text-[38px] font-bold leading-[1.05] tracking-[-0.035em] tabular-nums text-ink md:text-[46px]">
            {money0.format(scrub ? scrub.value : counted)}
          </span>
          <span className="text-base font-semibold text-ink-soft md:text-lg">RON</span>
        </div>
        <div key={scrub ? 's' : 'f'} className={`mt-1 min-h-[18px] text-[13px] tabular-nums ${scrub ? 'animate-[fade-in_160ms_ease-out] font-semibold text-ink-soft' : 'text-ink-muted'}`}>{caption}</div>
      </div>
      <div className="px-4 pt-3.5 md:px-5.5 md:pt-4">
        <CumulativeChart curve={curve} height={phone ? 64 : 92} hi={hi} onIndex={setHi} />
        <div aria-hidden="true" className="mt-1.5 flex justify-between text-[11px] tabular-nums text-ink-muted">
          <span>1</span>
          <span>{daily.length}</span>
        </div>
      </div>
      <div className="m-2 mt-3 grid grid-cols-3 gap-1 border-t border-line-soft pt-2 md:mx-3 md:mb-3 md:mt-3.5 md:pt-2.5">
        {stats.map((x) => (
          <button key={x.label} type="button" onClick={x.onClick} aria-label={`${x.label}: ${x.value}`} className={STAT}>
            <span className="flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-ink-muted">
              {x.label}
              <ChevronRight aria-hidden="true" className="hover-reveal hidden size-3.5 group-hover:opacity-100 group-focus-visible:opacity-100 md:block" />
            </span>
            <span className="mt-0.5 max-w-full truncate text-[15px] font-bold tabular-nums text-ink md:text-[17px]">{x.value}</span>
            <span className="max-w-full truncate text-[11.5px] tabular-nums text-ink-muted">{x.sub}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
