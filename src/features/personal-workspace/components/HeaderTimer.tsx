import '@stafy/features/personal-workspace/personal-workspace.css'
import { useNavigate } from '@tanstack/react-router'
import { useMyTimer } from '@stafy/features/personal-workspace/hooks/useTimer'
import { fmtClock, flashTimerBar, useTimerElapsed } from '@stafy/features/personal-workspace/utils/timer'

/** Phone, under a page title (not on Acasă, which has the bar): the running time, small; a tap goes to the bar. */
export function HeaderTimer() {
  const navigate = useNavigate()
  const timer = useMyTimer().data
  const ms = useTimerElapsed(timer)
  if (!timer) return null
  const frozen = !!timer.stopped_at
  return (
    <button
      type="button"
      onClick={() => {
        void navigate({ to: '/me' })
        flashTimerBar()
      }}
      aria-label={`Cronometru ${frozen ? 'oprit' : 'pornit'}: ${timer.activity.activity_name}, ${fmtClock(ms)}. Deschide`}
      className="mt-0.5 inline-flex max-w-full items-center gap-1.5 border-0 bg-transparent p-0 text-xs font-semibold leading-[1.3] text-ink-muted md:hidden"
    >
      <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${frozen ? 'bg-ink-muted' : 'motion-safe:animate-[timer-dot_2s_ease-in-out_infinite] bg-primary'}`} />
      <span className="tabular-nums text-ink-soft">{fmtClock(ms)}</span>
      <span className="truncate font-medium">· {frozen ? 'de salvat' : timer.activity.activity_name}</span>
    </button>
  )
}