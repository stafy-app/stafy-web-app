import '@stafy/features/personal-workspace/personal-workspace.css'
import { useEffect, type RefObject } from 'react'

const IGNORE = '.chart-glow, input, select, textarea, [data-noswipe]'

/** Phone: drag left/right anywhere on the page to change month (left = next); the page slides in from that side. Charts, fields and `[data-noswipe]` areas keep their own touch. */
export function useMonthSwipe(root: RefObject<HTMLElement | null>, enabled: boolean, prev: (() => void) | null, next: (() => void) | null) {
  useEffect(() => {
    const el = root.current
    if (!enabled || !el) return
    let x0 = 0
    let y0 = 0
    let ok = false
    const down = (e: TouchEvent) => {
      ok = e.touches.length === 1 && !(e.target as Element).closest(IGNORE)
      x0 = e.touches[0].clientX
      y0 = e.touches[0].clientY
    }
    const up = (e: TouchEvent) => {
      if (!ok) return
      ok = false
      const dx = e.changedTouches[0].clientX - x0
      const dy = e.changedTouches[0].clientY - y0
      if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return
      const go = dx < 0 ? next : prev
      if (!go) return
      go()
      el.classList.remove('swipe-l', 'swipe-r')
      void el.offsetWidth
      el.classList.add(dx < 0 ? 'swipe-l' : 'swipe-r')
      setTimeout(() => el.classList.remove('swipe-l', 'swipe-r'), 320)
    }
    el.addEventListener('touchstart', down, { passive: true })
    el.addEventListener('touchend', up, { passive: true })
    return () => {
      el.removeEventListener('touchstart', down)
      el.removeEventListener('touchend', up)
    }
  }, [root, enabled, prev, next])
}