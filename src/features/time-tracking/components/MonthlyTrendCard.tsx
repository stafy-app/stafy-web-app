import { useState } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { InfoTip } from '@stafy/components/ui/InfoTip'
import { Segmented } from '@stafy/components/ui/Segmented'
import { CARD, CARD_HEAD, CARD_TITLE } from '@stafy/components/ui/Card'
import { prefersReducedMotion } from '@stafy/lib/motion'
import { hoursFmt, money0 } from '@stafy/utils/format'
import type { TrendRow } from '@stafy/features/time-tracking/monthlyTrend'
import { monthLabel, type Period } from '@stafy/utils/period'

interface MonthlyTrendCardProps {
  /** Up to 12 months, oldest first. */
  rows: TrendRow[]
  /** Highlighted month; clicking a point reports its month. */
  selected?: Period
  onSelect?: (period: Period) => void
}

type Metric = 'gross' | 'hours'
type Window = '6' | '12'

interface DotProps {
  cx?: number
  cy?: number
  payload?: TrendRow
}

/** Gross (or hours) per month as a line, 6 or 12 months; the selected month is a filled, larger point. */
export function MonthlyTrendCard({ rows, selected, onSelect }: MonthlyTrendCardProps) {
  const [metric, setMetric] = useState<Metric>('gross')
  const [windowSize, setWindowSize] = useState<Window>('6')
  const shown = rows.slice(-Number(windowSize))
  const isSelected = (r?: TrendRow) => !!r && !!selected && r.year === selected.year && r.month === selected.month

  return (
    <section className={CARD}>
      <div className={CARD_HEAD}>
        <h2 className={`m-0 inline-flex items-center gap-1.5 ${CARD_TITLE}`}>
          Evoluție
          {onSelect && <InfoTip text="Apasă pe un punct ca să deschizi luna." />}
        </h2>
        <div className="flex flex-wrap gap-2">
          <Segmented<Metric> label="Indicator" value={metric} onChange={setMetric} options={[{ value: 'gross', label: 'Brut' }, { value: 'hours', label: 'Ore' }]} />
          <Segmented<Window> label="Perioadă" value={windowSize} onChange={setWindowSize} options={[{ value: '6', label: '6 luni' }, { value: '12', label: '12 luni' }]} />
        </div>
      </div>
      <div className="chart-glow h-[200px] p-4">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={shown}
            margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
            onClick={(state) => {
              const row = shown[Number(state?.activeTooltipIndex)]
              if (row && onSelect) onSelect({ year: row.year, month: row.month })
            }}
            style={{ cursor: onSelect ? 'pointer' : undefined }}
          >
            <CartesianGrid vertical={false} stroke="var(--color-line-soft)" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} />
            <YAxis tickLine={false} axisLine={false} fontSize={11} />
            <Tooltip
              cursor={{ stroke: 'var(--color-ink-muted)', strokeDasharray: '2 3', opacity: 0.6 }}
              wrapperStyle={{ outline: 'none', zIndex: 10 }}
              content={({ active, payload }) => {
                const row = active ? (payload?.[0]?.payload as TrendRow | undefined) : undefined
                if (!row) return null
                return (
                  <div role="status" className="rounded-[10px] bg-surface-2 px-2.5 py-2 text-xs text-ink shadow-pop ring-1 ring-line">
                    <div className="text-ink-muted">{monthLabel(row.year, row.month)}</div>
                    <strong className="text-sm tabular-nums">{metric === 'gross' ? `${money0.format(row.gross)} RON` : `${hoursFmt.format(row.total_hours)}h`}</strong>
                    {onSelect && !isSelected(row) && <div className="mt-0.5 text-[11px] text-ink-muted">Clic ca să deschizi luna</div>}
                  </div>
                )
              }}
            />
            <Line
              type="monotone"
              dataKey={metric === 'gross' ? 'gross' : 'total_hours'}
              name={metric === 'gross' ? 'De plată brut' : 'Ore'}
              stroke="var(--color-primary)"
              strokeWidth={2}
              dot={({ cx, cy, payload, index }: DotProps & { index?: number }) => (
                <circle
                  key={index}
                  cx={cx}
                  cy={cy}
                  r={isSelected(payload) ? 5.5 : 3.5}
                  fill={isSelected(payload) ? 'var(--color-primary)' : 'var(--color-surface)'}
                  stroke="var(--color-primary)"
                  strokeWidth={2}
                />
              )}
              isAnimationActive={!prefersReducedMotion()}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
