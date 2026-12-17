import '@stafy/features/personal-workspace/personal-workspace.css'
import { ChevronDown, Play, Square } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { TimeEntryOut } from '@stafy/api/generated/endpoints/index.schemas'
import { CARD } from '@stafy/components/ui/Card'
import { getActivityColor } from '@stafy/utils/activityColor'
import { fmtRon } from '@stafy/utils/format'
import { TimerActivityPicker, type TimerRate } from '@stafy/features/personal-workspace/components/TimerActivityPicker'
import { useDiscardTimer, useMyTimer, useStartTimer, useStopTimer, useSwitchTimer } from '@stafy/features/personal-workspace/hooks/useTimer'
import { buzz, fmtClock, useTimerElapsed } from '@stafy/features/personal-workspace/utils/timer'

interface TimerBarProps {
  rates: TimerRate[]
  /** Entries the usage ranking of the activities is read from (the month's). */
  entries: TimeEntryOut[]
  /** Phone layout: one tight row, a pinned pill when the bar scrolls out of view. */
  compact: boolean
  /** Remembered pick for a new timer, e.g. the last used activity. */
  defaultActivityId?: number
}

const hhmm = (iso: string) => new Date(iso).toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })
const GO = 'flex shrink-0 items-center justify-center rounded-full bg-primary text-white transition-transform duration-200 hover:scale-105 hover:brightness-105 active:scale-90 motion-reduce:transition-none'

/** Start/stop timer on Acasă, one row: [activity ▾] ... 00:00:00 [▶/■]. Stop saves a normal entry (toast: Anulează / Editează); a refused save freezes it until saved or discarded. */
export function TimerBar({ rates, entries, compact, defaultActivityId }: TimerBarProps) {
  const query = useMyTimer()
  const start = useStartTimer()
  const swap = useSwitchTimer()
  const stop = useStopTimer()
  const discard = useDiscardTimer()
  const timer = query.data ?? null
  const ms = useTimerElapsed(timer)
  const [open, setOpen] = useState(false)
  const [away, setAway] = useState(false)
  const barRef = useRef<HTMLElement>(null)
  const [sel, setSel] = useState(defaultActivityId)

  const usage = useMemo(() => {
    const stat = new Map<number, { n: number; last: string }>()
    for (const e of entries) {
      const s = stat.get(e.activity.id) ?? { n: 0, last: '' }
      s.n++
      if (e.time_start > s.last) s.last = e.time_start
      stat.set(e.activity.id, s)
    }
    return [...rates].map((r) => r.id).sort((a, b) => (stat.get(b)?.n ?? 0) - (stat.get(a)?.n ?? 0) || (stat.get(b)?.last ?? '').localeCompare(stat.get(a)?.last ?? ''))
  }, [rates, entries])

  const hasTimer = !!timer
  useEffect(() => {
    if (!compact || !hasTimer || !barRef.current || !window.IntersectionObserver) {
      setAway(false)
      return
    }
    const io = new IntersectionObserver(([en]) => setAway(!en.isIntersecting && en.boundingClientRect.top < 0), { threshold: 0 })
    io.observe(barRef.current)
    return () => io.disconnect()
  }, [compact, hasTimer])

  if (!query.isSuccess || rates.length === 0) return null
  const has = (id?: number) => rates.some((r) => r.id === id)
  const cur = timer ? timer.activity.id : has(sel) ? sel! : has(defaultActivityId) ? defaultActivityId! : usage[0]
  const curRate = rates.find((r) => r.id === cur)
  const frozen = !!timer?.stopped_at
  const busy = start.isPending || swap.isPending || stop.isPending || discard.isPending
  const amount = timer && curRate ? (ms / 3_600_000) * curRate.rate : 0
  const long = !!timer && ms > 8 * 3_600_000
  const startOn = (id: number) => {
    setSel(id)
    start.mutate(id)
  }
  const pick = (id: number) => (timer ? swap.mutate(id) : setSel(id))

  return (
    <div className={`relative ${open ? 'z-30' : 'z-[2]'}`}>
      <section
        ref={barRef}
        id="me-timerbar"
        aria-label="Cronometru"
        className={`${CARD} flex items-center transition-[background,border-color] duration-300 motion-reduce:transition-none ${compact ? 'gap-2.5 py-1.5 pl-2.5 pr-1.5' : 'gap-3.5 py-2.5 pl-3.5 pr-2.5'} ${timer ? 'border-primary/25 bg-[linear-gradient(265deg,color-mix(in_srgb,var(--color-primary)_9%,var(--color-surface))_0%,var(--color-surface)_60%)]' : ''}`}
      >
        <button
          type="button"
          data-tpick
          onClick={() => setOpen(!open)}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={`Activitate: ${curRate?.name}. ${timer ? 'Schimbă activitatea' : 'Alege activitatea'}`}
          className={`group flex min-w-0 flex-col items-start gap-0.5 rounded-[10px] text-left transition-colors hover:bg-surface-2 aria-expanded:bg-surface-2 ${compact ? 'flex-auto px-2 py-1' : 'px-2.5 py-1.5'}`}
        >
          <span className="flex items-center gap-1.5 whitespace-nowrap text-[11.5px] font-semibold text-ink-muted">
            {timer ? (
              <>
                <span aria-hidden="true" className={`size-1.5 rounded-full ${frozen ? 'bg-warning' : 'motion-safe:animate-[timer-dot_2s_ease-in-out_infinite] bg-primary'}`} />
                {frozen ? 'Oprit, nesalvat' : compact ? <span className="tabular-nums">≈ {fmtRon(amount)} · de la {hhmm(timer.started_at)}</span> : 'Cronometru pornit'}
              </>
            ) : (
              'Cronometru'
            )}
            {!compact && curRate && <span className="font-medium">· {curRate.rate} RON/h</span>}
          </span>
          <span className={`flex min-w-0 max-w-full items-center gap-[7px] font-semibold tracking-[-0.01em] ${compact ? 'text-[14.5px]' : 'text-[15px]'}`}>
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ background: getActivityColor(cur!) }} />
            <span className="truncate">{curRate?.name}</span>
            <ChevronDown aria-hidden="true" className="size-[15px] shrink-0 text-ink-muted transition-transform duration-200 group-aria-expanded:rotate-180" />
          </span>
        </button>
        {!compact && <div className="flex-1" />}
        <div className="shrink-0 text-right">
          <div role="timer" aria-live="off" className={`font-bold leading-none tracking-[-0.02em] tabular-nums transition-colors duration-300 ${compact ? 'text-[19px]' : 'text-2xl'} ${timer ? (frozen ? 'text-warning' : 'text-ink') : 'text-ink-muted opacity-60'}`}>
            {fmtClock(ms)}
          </div>
          {!compact && (
            <div className="mt-1 whitespace-nowrap text-[11.5px] tabular-nums text-ink-muted">
              {timer ? (
                <>
                  ≈ <strong className="text-ink-soft">{fmtRon(amount)}</strong> · de la {hhmm(timer.started_at)}
                </>
              ) : (
                'gata de pornire'
              )}
            </div>
          )}
        </div>
        {frozen && (
          <button type="button" disabled={busy} onClick={() => discard.mutate()} className="btn btn-ghost btn-xs text-error">
            Renunță
          </button>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={() => (timer ? stop.mutate() : startOn(cur!))}
          aria-label={timer ? 'Oprește și salvează pontajul' : `Pornește cronometrul pe ${curRate?.name}`}
          title={timer ? 'Oprește și salvează' : `Pornește · ${curRate?.name}`}
          className={`${GO} size-11 ${timer && !frozen ? 'motion-safe:animate-[timer-ring_2.4s_ease-out_infinite]' : ''}`}
        >
          {timer ? <Square aria-hidden="true" className="size-3.5 fill-current" /> : <Play aria-hidden="true" className="size-4 fill-current" />}
        </button>
      </section>

      {compact &&
        timer &&
        away &&
        createPortal(
          <div role="region" aria-label="Cronometru pornit" className="drop-in frosted fixed inset-x-3 top-[calc(env(safe-area-inset-top)+8px)] z-[70] flex h-12 items-center gap-2.5 rounded-full border border-primary/25 pl-3.5 pr-[5px] shadow-float">
            <span aria-hidden="true" className={`size-[7px] shrink-0 rounded-full ${frozen ? 'bg-warning' : 'motion-safe:animate-[timer-dot_2s_ease-in-out_infinite] bg-primary'}`} />
            <button type="button" onClick={() => barRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })} className="min-w-0 flex-1 truncate border-0 bg-transparent p-0 text-left text-sm font-semibold text-ink-soft">
              {timer.activity.activity_name}
            </button>
            <span className="text-base font-bold tabular-nums">{fmtClock(ms)}</span>
            <button type="button" disabled={busy} onClick={() => stop.mutate()} aria-label="Oprește și salvează pontajul" className={`${GO} size-[38px] ${frozen ? '' : 'motion-safe:animate-[timer-ring_2.4s_ease-out_infinite]'}`}>
              <Square aria-hidden="true" className="size-3.5 fill-current" />
            </button>
          </div>,
          document.body,
        )}

      {long && !frozen && (
        <div role="alert" className="mt-2 rounded-[10px] bg-warning/10 px-3 py-2 text-[13px]">
          <strong>Merge de peste 8 ore.</strong> <span className="text-ink-soft">L-ai uitat pornit? După oprire poți corecta ora de final.</span>
        </div>
      )}

      <TimerActivityPicker
        open={open}
        compact={compact}
        onClose={() => setOpen(false)}
        rates={rates}
        top={usage.slice(0, 3)}
        current={cur!}
        title={timer ? 'Schimbă activitatea' : 'Alege activitatea'}
        onPick={pick}
        onStart={!timer && compact ? (id) => (buzz(), startOn(id)) : undefined}
      />
    </div>
  )
}