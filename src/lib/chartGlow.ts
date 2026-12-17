const COLORS = {
  primary: 'color-mix(in srgb, var(--color-primary) 6%, transparent)',
  ink: 'color-mix(in srgb, var(--color-ink) 3.5%, transparent)',
}

/** One global listener lighting the card (`.glow-host`) of the chart (`.chart-glow`) under the mouse. Returns the cleanup. */
export function startChartGlow(): () => void {
  let on: HTMLElement | null = null
  const set = (host: HTMLElement | null) => {
    if (on && on !== host) on.classList.remove('glow-on')
    on = host
    host?.classList.add('glow-on')
  }
  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const chart = e.target instanceof Element ? e.target.closest<HTMLElement>('.chart-glow') : null
    const host = chart?.closest<HTMLElement>('.glow-host') ?? null
    if (!chart || !host) return set(null)
    const r = host.getBoundingClientRect()
    host.style.setProperty('--gx', `${e.clientX - r.left}px`)
    host.style.setProperty('--gy', `${e.clientY - r.top}px`)
    host.style.setProperty('--glow-c', chart.closest('[data-glow="ink"]') ? COLORS.ink : COLORS.primary)
    set(host)
  }
  const leave = () => set(null)
  document.addEventListener('pointermove', move, { passive: true })
  document.documentElement.addEventListener('pointerleave', leave)
  return () => {
    document.removeEventListener('pointermove', move)
    document.documentElement.removeEventListener('pointerleave', leave)
    set(null)
  }
}
