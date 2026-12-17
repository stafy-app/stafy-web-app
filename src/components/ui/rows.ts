/** Chevron at the end of a clickable row: nudges forward when the row (a `group`) is hovered. */
export const ROW_ARROW = 'transition-[translate] duration-200 ease-[var(--ease-out)] group-hover:translate-x-0.5 motion-reduce:transition-none'

/** Phone list row (60 px): pressed wash. The button is the `group`. */
export const MOBILE_ROW = 'group flex min-h-15 w-full items-center gap-3 px-4 py-2.5 text-left transition-colors active:bg-ink/6 motion-reduce:transition-none'

/** Desktop table: header and body cell, one look for every list (first column adds `pl-5`). */
export const TH = 'h-10 whitespace-nowrap px-4 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted'
export const TD = 'h-14 px-4 text-[13px]'
