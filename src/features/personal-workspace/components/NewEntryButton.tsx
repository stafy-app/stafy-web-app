import { Plus, Square } from 'lucide-react'
import { useNavigate } from '@tanstack/react-router'
import { useOpenEntryDialog } from '@stafy/features/personal-workspace/hooks/useOpenEntryDialog'
import { useMyTimer, useStopTimer } from '@stafy/features/personal-workspace/hooks/useTimer'
import { fmtClock, flashTimerBar, useTimerElapsed } from '@stafy/features/personal-workspace/utils/timer'

const BTN = 'btn btn-primary btn-sm hidden h-8 min-h-0 gap-1.5 rounded-[9px] px-3 md:inline-flex'

/** "Pontaj nou" in the personal top bar (desktop; phones use the "+" in the bottom nav). While a timer runs it becomes the timer: ■ 01:02:03 Oprește. */
export function NewEntryButton() {
  const open = useOpenEntryDialog()
  const navigate = useNavigate()
  const timer = useMyTimer().data
  const stop = useStopTimer()
  const ms = useTimerElapsed(timer)
  if (timer?.stopped_at)
    return (
      <button
        type="button"
        data-tour="new-entry" className={BTN}
        title="Cronometru oprit · salvează pontajul"
        onClick={() => {
          void navigate({ to: '/me' })
          flashTimerBar()
        }}
      >
        <span aria-hidden="true" className="size-[7px] rounded-full bg-white/60" />
        De salvat
      </button>
    )
  if (timer)
    return (
      <button type="button" data-tour="new-entry" className={BTN} disabled={stop.isPending} onClick={() => stop.mutate()} title={`Oprește și salvează · ${timer.activity.activity_name}`}>
        <Square aria-hidden="true" className="size-[11px] fill-current" />
        <span className="tabular-nums">{fmtClock(ms)}</span>
        <span className="font-medium opacity-85">Oprește</span>
      </button>
    )
  return (
    <button type="button" onClick={open} title="Pontaj nou" data-tour="new-entry" className={BTN}>
      <Plus aria-hidden="true" className="size-3.5" />
      Pontaj nou
    </button>
  )
}
