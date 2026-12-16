import { useEffect, useRef, useState } from 'react'

import { prefersReducedMotion } from '@stafy/lib/motion'

/** Animates to `target` over `durationMs`, easing out: from 0 on mount, from the last shown value afterwards. Shows `target` at once under reduced motion. */
export function useCountUp(target: number, durationMs: number) {
  const [value, setValue] = useState(0)
  const shown = useRef(0)
  const frameRef = useRef<number>(0)
  const reduced = prefersReducedMotion()

  useEffect(() => {
    if (reduced) return
    const from = shown.current
    const start = performance.now()

    function tick(now: number) {
      const progress = Math.min((now - start) / durationMs, 1)
      shown.current = from + (target - from) * (1 - Math.pow(1 - progress, 3))
      setValue(shown.current)
      if (progress < 1) frameRef.current = requestAnimationFrame(tick)
    }

    frameRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameRef.current)
  }, [target, durationMs, reduced])

  return reduced ? target : value
}
