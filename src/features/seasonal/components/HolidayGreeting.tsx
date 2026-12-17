import '@stafy/features/seasonal/seasonal.css'
import { lazy, Suspense, useRef, useState } from 'react'
import { ICONS } from '@stafy/lib/icons'
import { holidayCountdown, messageFor } from '@stafy/features/seasonal/calendar'
import { useSeason } from '@stafy/features/seasonal/hooks/useSeason'
import type { SeasonArea, SeasonConfig } from '@stafy/features/seasonal/types'

const GreetingDialog = lazy(() => import('@stafy/features/seasonal/components/GreetingDialog'))

const pad2 = (n: number) => String(n).padStart(2, '0')

/** Dismissed for today only; tomorrow it is back, and so is a message the admin has edited since (the length is part of the key). */
function hideKey(date: Date, id: string, text: string) {
  return `stafy-season-greeting-${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}-${id}-${text.length}`
}

const readHidden = (key: string) => {
  try {
    return localStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

/** The card: message of the day, countdown, opens the dialog. `onHide` omitted (the admin preview) = no close button. */
export function GreetingCard({ config, now, onHide }: { config: SeasonConfig; now: Date; onHide?: () => void }) {
  const [openFrom, setOpenFrom] = useState<DOMRect | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const message = messageFor(config, now)
  const countdown = config.countdown ? holidayCountdown(now) : null
  const Icon = message.id === 'anulnou' || message.id === 'revelion' ? ICONS.star : ICONS.gift
  const Close = ICONS.close

  return (
    <div
      ref={cardRef}
      role="status"
      className="drop-in flex items-center gap-3 overflow-hidden rounded-xl bg-[linear-gradient(120deg,color-mix(in_srgb,var(--season-red)_13%,var(--color-surface)),var(--color-surface)_55%,color-mix(in_srgb,var(--season-green)_10%,var(--color-surface)))] py-2.5 pl-3 pr-2 shadow-[inset_0_0_0_1px_var(--color-line-soft)] sm:gap-3.5 sm:py-3.5 sm:pl-[18px] sm:pr-4"
    >
      <button
        type="button"
        aria-haspopup="dialog"
        title="Deschide mesajul"
        onClick={() => cardRef.current && setOpenFrom(cardRef.current.getBoundingClientRect())}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 border-0 bg-transparent p-0 text-left font-[inherit] text-[inherit] focus-visible:rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:gap-3.5"
      >
      <span
        aria-hidden="true"
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--season-red)_16%,transparent)] text-[var(--season-red)] sm:size-10"
      >
        <Icon className="size-4 sm:size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-sm font-bold leading-snug text-ink sm:text-[15px]">{message.title}</span>
          {countdown && <span className="text-[11px] font-semibold text-ink-soft sm:text-xs">{countdown}</span>}
        </div>
        <p className="m-0 mt-0.5 line-clamp-2 text-xs leading-[1.45] text-ink-soft sm:line-clamp-none sm:text-[13px]">{message.text}</p>
      </div>
      </button>
      {onHide && (
      <button
        type="button"
        onClick={onHide}
        aria-label="Ascunde mesajul până mâine"
        title="Ascunde până mâine"
        className="flex size-7 shrink-0 cursor-pointer items-center justify-center self-start rounded-lg text-ink-muted transition-colors hover:bg-ink/8 hover:text-ink sm:size-[30px] sm:self-center"
      >
        <Close className="size-3.5 sm:size-4" />
      </button>
      )}
      {openFrom && (
        <Suspense fallback={null}>
          <GreetingDialog config={config} date={now} from={openFrom} onClose={() => setOpenFrom(null)} onHide={onHide ?? (() => {})} />
        </Suspense>
      )}
    </div>
  )
}

/** The holiday message at the top of Acasă (company and personal). Dismissed for today only. */
export function HolidayGreeting({ area }: { area: Extract<SeasonArea, 'company' | 'personal'> }) {
  const { config, holidays } = useSeason(area)
  const [hiddenKey, setHiddenKey] = useState<string | null>(null)
  if (!config || !holidays || !config.greeting) return null

  const now = new Date()
  const message = messageFor(config, now)
  const key = hideKey(now, message.id, message.title + message.text)
  if (hiddenKey === key || readHidden(key)) return null

  function hide() {
    try {
      localStorage.setItem(key, '1')
    } catch {
      // storage blocked: hidden until the next reload
    }
    setHiddenKey(key)
  }

  return <GreetingCard config={config} now={now} onHide={hide} />
}