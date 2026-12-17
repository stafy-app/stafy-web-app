import type { ReactNode } from 'react'

interface ChartTipProps {
  /** Horizontal anchor in percent of the chart width. */
  x: number
  /** Vertical anchor in px from the top of the chart. */
  y: number
  children: ReactNode
}

/** Floating detail card kept inside its chart (clamped to the edges). */
export function ChartTip({ x, y, children }: ChartTipProps) {
  return (
    <div
      role="status"
      className="chart-tip pointer-events-none absolute z-10 min-w-30 -translate-x-1/2 whitespace-nowrap rounded-[10px] bg-surface-2 px-2.5 py-2 text-xs text-ink shadow-pop ring-1 ring-line"
      style={{ left: `clamp(70px, ${x}%, calc(100% - 70px))`, top: y }}
    >
      {children}
    </div>
  )
}
