import '@stafy/features/personal-workspace/personal-workspace.css'
import { useEffect, useState } from 'react'
import type { TimerOut } from '@stafy/api/generated/endpoints/index.schemas'

export const fmtClock = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000))
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`
}

/** Elapsed ms of a timer, ticking once a second while it runs; frozen at `stopped_at` otherwise. 0 without a timer. */
export function useTimerElapsed(timer: TimerOut | null | undefined): number {
  const [now, setNow] = useState(() => Date.now())
  const running = !!timer && !timer.stopped_at
  useEffect(() => {
    if (!running) return
    const first = setTimeout(() => setNow(Date.now()), 0)
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => {
      clearTimeout(first)
      clearInterval(t)
    }
  }, [running])
  if (!timer) return 0
  return Math.max(0, (timer.stopped_at ? new Date(timer.stopped_at).getTime() : now) - new Date(timer.started_at).getTime())
}

/** Short vibration on start/stop where the browser allows it (Android; iPhone does not). */
export const buzz = () => {
  try {
    navigator.vibrate?.(12)
  } catch {
    /* not supported */
  }
}

/** Scrolls to the timer bar on Acasă and flashes it (the bar's id is `me-timerbar`). */
export function flashTimerBar() {
  let tries = 0
  const find = () => {
    const el = document.getElementById('me-timerbar')
    if (!el) {
      if (++tries < 20) setTimeout(find, 60)
      return
    }
    el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    el.classList.remove('motion-safe:animate-[timer-flash_1.4s_ease-out]')
    void el.offsetWidth
    el.classList.add('motion-safe:animate-[timer-flash_1.4s_ease-out]')
  }
  setTimeout(find, 60)
}