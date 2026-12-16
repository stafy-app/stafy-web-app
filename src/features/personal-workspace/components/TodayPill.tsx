import { Link } from '@tanstack/react-router'
import { useTodayHours } from '@stafy/features/personal-workspace/hooks/useTodayHours'
import { fmtH } from '@stafy/utils/format'

/** "Azi: 6,5h" in the personal top bar (desktop): hours clocked today, links to the history. Shares the month's entries query with Acasă. */
export function TodayPill() {
  const { hours } = useTodayHours()
  return (
    <Link
      to="/me/history"
      title="Orele pontate azi"
      aria-label={`Azi: ${hours ? fmtH(hours) : 'nimic pontat'}. Deschide istoricul`}
      className="hidden h-8 items-center gap-2 whitespace-nowrap rounded-full bg-surface-2 px-3 text-[13px] font-semibold text-ink-soft no-underline transition-colors hover:bg-ink/[0.07] md:inline-flex"
    >
      <span aria-hidden="true" className={`size-[7px] rounded-full ${hours ? 'bg-success' : 'bg-ink-muted'}`} />
      Azi: <span className={`tabular-nums ${hours ? 'text-ink' : 'text-ink-muted'}`}>{hours ? fmtH(hours) : '—'}</span>
    </Link>
  )
}
