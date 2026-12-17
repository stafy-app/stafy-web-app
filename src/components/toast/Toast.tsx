import '@stafy/components/toast/toast.css'
import { useRef } from 'react'
import { ICONS } from '@stafy/lib/icons'
import type { ToastItem, ToastTone } from '@stafy/lib/toast'

interface ToastProps {
  item: ToastItem
  onDismiss: (id: string) => void
}

const SWIPE_DISMISS_PX = 24

// 'danger' is the public tone name (standard toast UX vocabulary); the
// stafy DaisyUI theme's own semantic for this color is 'error', not 'danger'.
const TONE: Record<ToastTone, { fill: string; text: string }> = {
  success: { fill: 'bg-success', text: 'text-success' },
  info: { fill: 'bg-info', text: 'text-info' },
  warning: { fill: 'bg-warning', text: 'text-warning' },
  danger: { fill: 'bg-error', text: 'text-error' },
}

/** Desktop: glass card with a time bar, top right. Phone: a centred pill at the top, no bar and no X; swipe up to dismiss. */
export function Toast({ item, onDismiss }: ToastProps) {
  const Icon = ICONS[item.icon]
  const tone = TONE[item.tone]
  const ref = useRef<HTMLDivElement>(null)
  const startY = useRef(0)

  return (
    <div
      ref={ref}
      onTouchStart={(e) => {
        startY.current = e.touches[0].clientY
      }}
      onTouchMove={(e) => {
        const dy = e.touches[0].clientY - startY.current
        if (dy < 0 && ref.current) ref.current.style.transform = `translateY(${dy}px)`
        if (dy < -SWIPE_DISMISS_PX) onDismiss(item.id)
      }}
      onTouchEnd={() => {
        if (ref.current) ref.current.style.transform = ''
      }}
      className={`pointer-events-auto relative flex min-w-70 max-w-95 items-center gap-3 overflow-hidden rounded-xl py-2.5 pr-2.5 pl-3 text-[13px] font-medium text-ink drop-shadow-lg md:bg-surface md:ring-1 md:ring-line max-md:min-w-0 max-md:max-w-[calc(100vw-24px)] max-md:touch-none max-md:gap-2.5 max-md:rounded-full max-md:bg-surface-2 max-md:py-2 max-md:pr-3.5 max-md:pl-2 max-md:text-sm max-md:font-semibold ${
        item.leaving ? 'animate-toast-out' : 'animate-toast-in'
      }`}
    >
      <div className={`flex size-[22px] shrink-0 items-center justify-center rounded-full max-md:size-[26px] ${tone.fill}`}>
        <Icon className={`size-3.5 text-white${item.icon === 'loading' ? ' animate-spin' : ''}`} />
      </div>

      <div className="min-w-0 flex-1 max-md:truncate">{item.message}</div>

      {item.actions.map((action) => (
        <button
          key={action.label}
          type="button"
          className="shrink-0 rounded-md px-1 py-1.5 text-[13px] font-bold text-primary-text max-md:ml-0.5 max-md:rounded-none max-md:border-l max-md:border-line max-md:py-1 max-md:pr-0.5 max-md:pl-2.5"
          onClick={() => {
            action.onClick()
            onDismiss(item.id)
          }}
        >
          {action.label}
        </button>
      ))}

      <button
        type="button"
        className="inline-flex size-[22px] shrink-0 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink max-md:hidden"
        aria-label="Închide notificarea"
        onClick={() => onDismiss(item.id)}
      >
        <ICONS.close className="size-[13px]" />
      </button>

      {/* Duration is per toast, so it is the one value passed as inline style. */}
      <div
        className={`absolute bottom-0 left-0 h-0.5 w-full origin-left opacity-70 max-md:hidden ${tone.fill}`}
        style={{
          animation: `toast-timebar ${item.duration}ms linear forwards`,
          // Freeze at the current width on exit; removing the animation would snap the bar back to full.
          animationPlayState: item.leaving ? 'paused' : 'running',
        }}
      />
    </div>
  )
}