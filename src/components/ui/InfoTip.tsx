import { Info } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

interface InfoTipProps {
  text: string
  size?: number
  label?: string
}

interface Placement {
  x: number
  y: number
  below: boolean
}

const MARGIN = 130 // half the tooltip's max width, so it never leaves the viewport sideways

/** "i" with an explanation on hover, focus or tap. Rule: explanations live here, not as helper text under fields. */
export function InfoTip({ text, size = 14, label }: InfoTipProps) {
  const ref = useRef<HTMLButtonElement>(null)
  const id = useId()
  const [placement, setPlacement] = useState<Placement | null>(null)

  const show = () => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    const x = Math.min(Math.max(rect.left + rect.width / 2, MARGIN), window.innerWidth - MARGIN)
    // Flip under the icon when there is no room above it.
    const below = rect.top < 80
    setPlacement({ x, y: below ? rect.bottom + 8 : rect.top - 8, below })
  }
  const hide = () => setPlacement(null)

  return (
    <>
      <button
        ref={ref}
        type="button"
        aria-label={label ?? 'Informații'}
        aria-describedby={placement ? id : undefined}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        onKeyDown={(e) => e.key === 'Escape' && hide()}
        onClick={(e) => {
          e.stopPropagation()
          if (placement) hide()
          else show()
        }}
        className={`inline-flex cursor-help items-center align-middle ${placement ? 'text-ink' : 'text-ink-muted'}`}
      >
        <Info aria-hidden="true" width={size} height={size} />
      </button>
      {placement &&
        createPortal(
          <span
            id={id}
            role="tooltip"
            // Popover = top layer: it stays above a modal <dialog>, which no z-index can beat.
            popover="manual"
            ref={(el) => el?.showPopover()}
            style={{ left: placement.x, top: placement.y }}
            className={`pointer-events-none fixed inset-auto m-0 w-max overflow-visible border-0 max-w-60 rounded-lg bg-surface-2 px-2.5 py-2 text-left text-xs font-medium normal-case leading-snug tracking-normal whitespace-normal text-ink shadow-float ring-1 ring-line-soft transition-opacity duration-100 motion-reduce:transition-none starting:opacity-0 ${
              placement.below ? '-translate-x-1/2' : '-translate-x-1/2 -translate-y-full'
            }`}
          >
            {text}
          </span>,
          document.body,
        )}
    </>
  )
}
