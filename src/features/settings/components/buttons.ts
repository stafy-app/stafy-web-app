/** Settings buttons as in the prototype: 32 px, 8 px radius, 13 px semibold (not DaisyUI's pill). */
const BASE =
  'inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold whitespace-nowrap transition-colors motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50'

export const BTN_SOFT = `${BASE} bg-surface-2 text-ink hover:bg-line-soft`
export const BTN_GHOST = `${BASE} text-ink hover:bg-surface-2`
export const BTN_PRIMARY = `${BASE} bg-primary text-white hover:bg-[var(--color-primary-hover)]`
export const BTN_DANGER = `${BASE} bg-error text-white hover:brightness-90`
