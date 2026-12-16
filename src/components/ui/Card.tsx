import type { ReactNode } from 'react'

/** The one card surface (prototype `SURFACE`): surface fill, hairline border, `radius-lg`. Add `overflow-hidden`/padding at the call site. */
export const CARD_PLAIN =
  'rounded-lg border border-line-soft bg-surface transition-[border-color] duration-200 hover:border-[color-mix(in_srgb,var(--color-ink)_10%,var(--color-line-soft))] motion-reduce:transition-none'
/** The card plus the chart-glow host (`glow-host`): a card holding a `.chart-glow` chart lights up under the pointer. Cards with their own light (`spotlight`) use `CARD_PLAIN`. */
export const CARD = `glow-host ${CARD_PLAIN}`
export const CARD_HEAD = 'flex flex-wrap items-start justify-between gap-3 border-b border-line-soft px-5 py-4'
export const CARD_TITLE = 'text-sm font-semibold text-ink'
export const CARD_SUB = 'mt-0.5 text-xs text-ink-muted'

interface PanelProps {
  title: string
  sub?: string
  /** Right side of the header (a link or a control). */
  action?: ReactNode
  /** Edge-to-edge body (tables). */
  flush?: boolean
  children: ReactNode
}

/** Card with a title + subtitle header, like the prototype's Panel. */
export function Panel({ title, sub, action, flush, children }: PanelProps) {
  return (
    <section className={`${CARD} overflow-hidden`}>
      <header className="flex items-center justify-between gap-3 border-b border-line-soft px-5 py-3.5">
        <div className="min-w-0">
          <h3 className={`m-0 ${CARD_TITLE}`}>{title}</h3>
          {sub && <p className={`m-0 ${CARD_SUB}`}>{sub}</p>}
        </div>
        {action}
      </header>
      <div className={flush ? '' : 'p-4'}>{children}</div>
    </section>
  )
}
