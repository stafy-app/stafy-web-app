import { Link } from '@tanstack/react-router'
import { X } from 'lucide-react'
import { useState } from 'react'
import { useTodayHours } from '@stafy/features/personal-workspace/hooks/useTodayHours'
import { fmtH } from '@stafy/utils/format'

/** "Azi: 6,5h" in the personal top bar (desktop): hours clocked today, links to the history. Shares the month's entries query with Acasă. */
export function TodayPill({ className = 'hidden md:inline-flex' }: { className?: string }) {
  const { hours } = useTodayHours()
  return (
    <Link
      to="/me/history"
      title="Orele pontate azi"
      aria-label={`Azi: ${hours ? fmtH(hours) : 'nimic pontat'}. Deschide istoricul`}
      className={`h-8 items-center gap-2 whitespace-nowrap rounded-full bg-surface-2 px-3 text-[13px] font-semibold text-ink-soft no-underline transition-colors hover:bg-ink/[0.07] ${className}`}
    >
      <span aria-hidden="true" className={`size-[7px] rounded-full ${hours ? 'bg-success' : 'bg-ink-muted'}`} />
      Azi: <span className={`tabular-nums ${hours ? 'text-ink' : 'text-ink-muted'}`}>{hours ? fmtH(hours) : '—'}</span>
    </Link>
  )
}

const CLOSED_KEY = 'stafy-today-closed'

/** Phone: the same pill above the timer, with an X that hides it for the rest of the day (it is back tomorrow). */
export function TodayStrip() {
  const [closed, setClosed] = useState(() => localStorage.getItem(CLOSED_KEY) === new Date().toDateString())
  if (closed) return null
  return (
    <div className="flex items-center gap-1.5">
      <TodayPill className="inline-flex flex-1" />
      <button
        type="button"
        aria-label="Închide"
        className="btn btn-circle btn-ghost btn-sm"
        onClick={() => {
          localStorage.setItem(CLOSED_KEY, new Date().toDateString())
          setClosed(true)
        }}
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    </div>
  )
}
