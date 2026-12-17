/** One global listener feeding the `frosted` spotlight: sets --gx/--gy (pointer position inside the surface) on the hovered one. Returns the cleanup. */
export function startGlassSpotlight(): () => void {
  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || !(e.target instanceof Element)) return
    const glass = e.target.closest<HTMLElement>('.frosted')
    if (!glass) return
    const r = glass.getBoundingClientRect()
    glass.style.setProperty('--gx', `${e.clientX - r.left}px`)
    glass.style.setProperty('--gy', `${e.clientY - r.top}px`)
  }
  document.addEventListener('pointermove', move, { passive: true })
  return () => document.removeEventListener('pointermove', move)
}
