import '@stafy/features/seasonal/seasonal.css'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ICONS } from '@stafy/lib/icons'
import { prefersReducedMotion } from '@stafy/lib/motion'
import { countdownParts, holidayCountdown, messageFor } from '@stafy/features/seasonal/calendar'
import { Garland } from '@stafy/features/seasonal/components/Garland'
import { Snowfall } from '@stafy/features/seasonal/components/Snowfall'
import { SnowCloud } from '@stafy/features/seasonal/components/SnowCloud'
import type { SeasonConfig } from '@stafy/features/seasonal/types'

interface GreetingDialogProps {
  config: SeasonConfig
  /** The day shown (defaults to today; the admin preview passes a simulated one). */
  date?: Date
  /** The card's box on screen: the dialog grows out of it and shrinks back into it. */
  from: DOMRect
  onClose: () => void
  /** "Mulțumim!": closes and hides the card for today. */
  onHide: () => void
}

/** The message opened large: a small sky with cloud, lights and snow, the big countdown, the full text. Esc, a click outside or the button close it. */
export default function GreetingDialog({ config, date, from, onClose, onHide }: GreetingDialogProps) {
  const now = date ?? new Date()
  const message = messageFor(config, now)
  const parts = config.countdown ? countdownParts(now) : null
  const special = !parts && config.countdown ? holidayCountdown(now) : null // "Mâine e Crăciunul"
  const newYear = message.id === 'anulnou' || message.id === 'revelion'
  const Icon = newYear ? ICONS.star : ICONS.gift
  const Close = ICONS.close

  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const [leaving, setLeaving] = useState(false)
  // The panel scrolls only once the entrance has finished: the content slides in from below (`item-in`), and while it
  // does it briefly overflows the panel, which flashed a scrollbar.
  const [settled, setSettled] = useState(() => prefersReducedMotion() || typeof Element.prototype.animate !== 'function')

  const flip = (reverse: boolean) => {
    const el = panelRef.current
    if (!el || prefersReducedMotion() || !el.animate) return null
    const r = el.getBoundingClientRect()
    const frames = [
      { transform: `translate(${from.left - r.left}px, ${from.top - r.top}px) scale(${from.width / r.width}, ${from.height / r.height})`, opacity: 0.4, borderRadius: '14px' },
      { transform: 'none', opacity: 1, borderRadius: '20px' },
    ]
    return el.animate(reverse ? frames.reverse() : frames, {
      duration: reverse ? 280 : 460,
      easing: reverse ? 'cubic-bezier(.4,0,1,1)' : 'cubic-bezier(.16,1,.3,1)',
      fill: 'both',
    })
  }

  useLayoutEffect(() => {
    const opening = flip(false)
    if (opening) opening.onfinish = () => window.setTimeout(() => setSettled(true), 80)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once, on open
  }, [])

  const previousFocus = useRef(document.activeElement as HTMLElement | null)
  function close(after?: () => void) {
    if (leaving) return
    setLeaving(true)
    const animation = flip(true)
    const done = () => {
      onClose()
      after?.()
      previousFocus.current?.focus?.({ preventScroll: true })
    }
    if (animation) animation.onfinish = done
    else done()
  }

  const closeRef2 = useRef(close)
  useEffect(() => {
    closeRef2.current = close
  })
  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef2.current()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  return createPortal(
    <div
      className={`fixed inset-0 z-[60] flex items-center justify-center bg-[rgb(15_23_42/0.5)] p-4 backdrop-blur-md transition-opacity duration-[240ms] ${leaving ? 'opacity-0' : 'opacity-100'}`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="greeting-title"
        className={`relative max-h-[calc(100vh-32px)] w-[min(460px,100%)] origin-top-left ${settled && !leaving ? 'overflow-auto' : 'overflow-hidden'} rounded-[20px] bg-surface text-ink shadow-[0_30px_80px_-20px_rgb(0_0_0/0.6),inset_0_0_0_1px_var(--color-line-soft)]`}
      >
        <div className="relative h-[190px] overflow-hidden bg-[linear-gradient(160deg,color-mix(in_srgb,var(--season-red)_30%,var(--color-surface)),color-mix(in_srgb,var(--season-red)_10%,var(--color-surface))_45%,color-mix(in_srgb,var(--season-green)_16%,var(--color-surface)))]">
          {config.snow && config.cloud && <SnowCloud contained />}
          {config.lights && <Garland contained palette={config.lights_style} />}
          {config.snow && !prefersReducedMotion() && <Snowfall contained intensity="moderat" interactive fromCloud={config.cloud} />}
          <div className="absolute inset-0 z-[2] flex items-center justify-center pt-[18px]">
            {parts ? (
              <div className="text-center">
                <div className="text-[64px] font-extrabold leading-none tracking-[-0.04em] tabular-nums">{parts.n}</div>
                <div className="mt-1.5 text-[13px] font-semibold text-ink-soft">{parts.label}</div>
              </div>
            ) : (
              <span
                aria-hidden="true"
                className="flex size-[76px] items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--color-surface)_70%,transparent)] text-[var(--season-red)] shadow-[0_10px_30px_-10px_rgb(224_50_63/0.6)]"
              >
                <Icon className="size-9" />
              </span>
            )}
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={() => close()}
            aria-label="Închide"
            title="Închide"
            className="absolute right-3 top-[26px] z-[6] flex size-[34px] cursor-pointer items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--color-surface)_75%,transparent)] text-ink backdrop-blur-sm"
          >
            <Close className="size-4" />
          </button>
        </div>
        <div className="item-in px-6 pb-5 pt-[22px] [animation-delay:140ms]">
          {special && <div className="mb-1.5 text-xs font-bold uppercase tracking-[0.06em] text-[var(--season-red)]">{special}</div>}
          <h2 id="greeting-title" className="m-0 text-2xl font-bold leading-tight tracking-[-0.02em]">
            {message.title}
          </h2>
          <p className="m-0 mt-2.5 text-[15px] leading-relaxed text-ink-soft">{message.text}</p>
          <div className="mt-3.5 text-xs text-ink-muted">
            Echipa Stafy · {now.toLocaleDateString('ro-RO', { day: 'numeric', month: 'long' })} {now.getFullYear()}
          </div>
          <div className="mt-5 flex justify-end">
            <button type="button" className="btn btn-primary btn-sm" onClick={() => close(onHide)}>
              Mulțumim!
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}