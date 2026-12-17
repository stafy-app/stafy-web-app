import '@stafy/features/personal-workspace/personal-workspace.css'
import { Check, Play } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Sheet } from '@stafy/components/ui/Sheet'
import { getActivityColor } from '@stafy/utils/activityColor'
import { money2 } from '@stafy/utils/format'

export interface TimerRate {
  id: number
  name: string
  rate: number
}

interface PickerProps {
  open: boolean
  onClose: () => void
  rates: TimerRate[]
  /** Ids of the most used activities, shown first. */
  top: number[]
  current: number
  title: string
  onPick: (id: number) => void
  /** Phone, nothing running: each row also gets a play button that starts right away. */
  onStart?: (id: number) => void
  compact: boolean
}

/** Activity list of the timer: "Folosite des" (3) then the rest. A popover on desktop, a bottom sheet on phones. */
export function TimerActivityPicker({ open, onClose, rates, top, current, title, onPick, onStart, compact }: PickerProps) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open || compact) return
    const off = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node) && !(e.target as Element).closest('[data-tpick]')) onClose()
    }
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('mousedown', off)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', off)
      document.removeEventListener('keydown', esc)
    }
  }, [open, compact, onClose])

  const row = (r: TimerRate) => (
    <button
      key={r.id}
      type="button"
      role="option"
      aria-selected={r.id === current}
      onClick={() => {
        onPick(r.id)
        onClose()
      }}
      className={`flex w-full items-center gap-2.5 rounded-[9px] px-2.5 text-left text-sm transition-colors hover:bg-surface-2 focus-visible:bg-surface-2 focus-visible:outline-none ${compact ? 'min-h-[50px] text-[15px]' : 'min-h-10'} ${r.id === current ? 'bg-primary/10 font-semibold' : 'font-medium'}`}
    >
      <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ background: getActivityColor(r.id) }} />
      <span className="min-w-0 flex-1 truncate">{r.name}</span>
      <span className="text-[12.5px] tabular-nums text-ink-muted">{money2.format(r.rate)} RON/h</span>
      {onStart ? (
        <span
          role="button"
          tabIndex={0}
          aria-label={`Pornește acum pe ${r.name}`}
          className="-mr-1 flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-text active:scale-90"
          onClick={(e) => {
            e.stopPropagation()
            onStart(r.id)
            onClose()
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              e.stopPropagation()
              onStart(r.id)
              onClose()
            }
          }}
        >
          <Play aria-hidden="true" className="size-4 fill-current" />
        </span>
      ) : (
        <span className="flex w-4 justify-end">{r.id === current && <Check aria-hidden="true" className="size-4 text-primary-text" />}</span>
      )}
    </button>
  )
  const topRows = top.map((id) => rates.find((r) => r.id === id)).filter((r): r is TimerRate => !!r)
  const rest = rates.filter((r) => !top.includes(r.id))
  const list = (
    <div role="listbox" aria-label={title}>
      {rest.length > 0 && <div className="px-2.5 pb-1 pt-2 text-[11px] font-bold uppercase tracking-wider text-ink-muted">Folosite des</div>}
      {topRows.map(row)}
      {rest.length > 0 && (
        <>
          <div className="px-2.5 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wider text-ink-muted">Toate celelalte</div>
          {rest.map(row)}
        </>
      )}
    </div>
  )
  if (compact)
    return (
      <Sheet open={open} onClose={onClose} title={title}>
        <div className="-mx-1.5">{list}</div>
      </Sheet>
    )
  if (!open) return null
  return (
    <div ref={ref} className="origin-top-left motion-safe:animate-[pop-down_200ms_var(--ease-out)] absolute left-2 top-[calc(100%+6px)] z-40 max-h-[360px] w-[300px] overflow-y-auto rounded-[14px] border border-line-soft bg-surface p-1.5 shadow-pop">
      {list}
    </div>
  )
}