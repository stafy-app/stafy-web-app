import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { PointerEvent, ReactNode } from 'react'
import { prefersReducedMotion } from '@stafy/lib/motion'

const SIZE = { sm: 'md:max-w-sm', md: 'md:max-w-lg', lg: 'md:max-w-2xl' } as const
const EXIT_MS = { phone: 280, desktop: 170 }

interface SheetProps {
  open: boolean
  onClose: () => void
  title: string
  /** Small node next to the title, usually an InfoTip. */
  titleExtra?: ReactNode
  children: ReactNode
  footer?: ReactNode
  size?: keyof typeof SIZE
  /** Phone only: always fill 90% of the height instead of fitting the content. */
  tall?: boolean
}

const isPhone = () => window.matchMedia('(max-width: 767px)').matches

/**
 * Bottom sheet on phones, centred dialog from `md` up. Built on the native `<dialog>`: focus is trapped, the rest of
 * the page is inert, Escape closes. On a phone the sheet can be dragged down by its handle or title to dismiss.
 * Keep passing `title`/`children` while `open` is false: the sheet stays mounted for its exit animation.
 */
export function Sheet({ open, onClose, title, titleExtra, children, footer, size = 'md', tall }: SheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const drag = useRef<{ y: number; t: number; h: number } | null>(null)

  // Opening and closing drive the DOM directly (data attributes + CSS variable), so a drag never re-renders React.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open) {
      delete dialog.dataset.closing
      dialog.style.setProperty('--dy', '0px')
      if (!dialog.open) dialog.showModal()
      // showModal focuses the first control: in the header that is the title's InfoTip, which would open its tooltip by itself.
      if (dialog.querySelector('[data-sheet-head]')?.contains(document.activeElement)) dialog.focus({ preventScroll: true })
      return
    }
    if (!dialog.open) return
    dialog.dataset.closing = 'true'
    const exit = prefersReducedMotion() ? 0 : isPhone() ? EXIT_MS.phone : EXIT_MS.desktop
    const timer = window.setTimeout(() => {
      dialog.close()
      delete dialog.dataset.closing
    }, exit)
    return () => window.clearTimeout(timer)
  }, [open])

  // iOS keeps the layout viewport when the keyboard opens, so a bottom sheet would sit behind it. Lift the sheet by the
  // keyboard's height (--kb), cap it to what is left (--vvh) and bring the focused field into view.
  useEffect(() => {
    const dialog = dialogRef.current
    const vv = window.visualViewport
    if (!open || !dialog || !vv) return
    const fit = () => {
      dialog.style.setProperty('--kb', `${Math.max(0, window.innerHeight - vv.height - vv.offsetTop)}px`)
      dialog.style.setProperty('--vvh', `${vv.height}px`)
    }
    const reveal = (e: FocusEvent) => {
      if (isPhone() && e.target instanceof HTMLElement && e.target.matches('input, textarea, select'))
        window.setTimeout(() => (e.target as HTMLElement).scrollIntoView({ block: 'center', behavior: 'smooth' }), 300)
    }
    fit()
    vv.addEventListener('resize', fit)
    vv.addEventListener('scroll', fit)
    dialog.addEventListener('focusin', reveal)
    return () => {
      vv.removeEventListener('resize', fit)
      vv.removeEventListener('scroll', fit)
      dialog.removeEventListener('focusin', reveal)
      dialog.style.removeProperty('--kb')
      dialog.style.removeProperty('--vvh')
    }
  }, [open])

  const down = (e: PointerEvent<HTMLDivElement>) => {
    const dialog = dialogRef.current
    if (!dialog || !isPhone() || (e.target as HTMLElement).closest('button')) return
    drag.current = { y: e.clientY, t: performance.now(), h: dialog.offsetHeight }
    dialog.dataset.dragging = 'true'
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    const d = e.clientY - drag.current.y
    dialogRef.current?.style.setProperty('--dy', `${d > 0 ? d : d / 6}px`)
  }
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const start = drag.current
    const dialog = dialogRef.current
    if (!start || !dialog) return
    drag.current = null
    delete dialog.dataset.dragging
    const d = e.clientY - start.y
    const speed = d / Math.max(1, performance.now() - start.t)
    if (d > Math.min(140, start.h * 0.3) || (speed > 0.6 && d > 30)) onClose()
    else dialog.style.setProperty('--dy', '0px')
  }

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      aria-label={title}
      // Escape: let React state decide, not the browser, so the exit animation runs.
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      // A click that lands on the <dialog> itself (not its content) is a click on the backdrop.
      onClick={(e) => e.target === e.currentTarget && onClose()}
      // Android back gesture closes the dialog natively (cancel can't be prevented without a recent tap): sync React, or it can't reopen.
      onClose={() => open && onClose()}
      className={[
        'm-0 w-full max-w-full overflow-hidden outline-none border border-line bg-surface p-0 text-ink shadow-float-lg',
        'open:flex open:flex-col',
        // phone: pinned to the bottom, rounded on top
        'max-md:mt-auto max-md:mb-(--kb) max-md:max-h-[min(90dvh,calc(var(--vvh,100dvh)_-_8px))] max-md:translate-y-(--dy) max-md:rounded-t-[20px] max-md:border-b-0 max-md:pb-[env(safe-area-inset-bottom)]',
        tall ? 'max-md:h-[min(90dvh,calc(var(--vvh,100dvh)_-_8px))]' : '',
        // desktop: centred
        `md:m-auto md:max-h-[88vh] md:rounded-2xl ${SIZE[size]}`,
        // motion
        'transition-[translate,opacity,scale] max-md:duration-[380ms] md:duration-[220ms] ease-[cubic-bezier(.32,.72,0,1)] md:ease-[var(--ease-out)] motion-reduce:transition-none',
        'open:max-md:animate-[sheet-up_380ms_cubic-bezier(.32,.72,0,1)] open:md:animate-[dialog-in_220ms_var(--ease-out)] motion-reduce:animate-none',
        'data-[closing]:max-md:translate-y-full data-[closing]:max-md:duration-[280ms] data-[closing]:md:translate-y-2 data-[closing]:md:scale-[0.98] data-[closing]:md:opacity-0 data-[closing]:md:duration-[170ms] data-[closing]:md:ease-in',
        'data-[dragging]:transition-none',
        // backdrop
        'backdrop:animate-[fade-in_200ms_ease-out] backdrop:bg-scrim backdrop:backdrop-blur-[3px] backdrop:transition-opacity backdrop:duration-200 data-[closing]:backdrop:opacity-0',
      ].join(' ')}
    >
      <div
        data-sheet-head
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className="shrink-0 touch-none max-md:cursor-grab"
      >
        <div aria-hidden="true" className="mx-auto mt-2 h-1 w-9 rounded-full bg-line md:hidden" />
        <div className="flex items-center gap-3 px-5 pb-1.5 pt-2.5">
          <h2 className="text-lg font-bold">{title}</h2>
          {titleExtra}
          <span className="flex-1" />
          <button type="button" aria-label="Închide" onClick={onClose} className="btn btn-circle btn-ghost btn-sm">
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>
      {/* flex-auto, not flex-1: with a 0% basis WebKit collapses the body to 0 when the dialog has no fixed height (non-`tall`). */}
      <div className="min-h-0 flex-auto overflow-y-auto overscroll-contain px-5 pb-4 pt-1">{children}</div>
      {footer && <div className="shrink-0 border-t border-line-soft px-5 pb-3 pt-2.5">{footer}</div>}
    </dialog>
  )
}
