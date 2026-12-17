import { createPortal } from 'react-dom'
import { useEffect, useRef, useSyncExternalStore } from 'react'
import { Toast } from './Toast'
import { dismissToast, getSnapshot, subscribe } from '@stafy/lib/toast'

// Portaled to document.body so position: fixed can never be broken by a
// future ancestor with a transform/filter (e.g. inside AppLayout's main).
// A manual popover lives in the top layer, like the `<dialog>` Sheets: a z-index can never lift a toast above an open
// sheet, being shown later can. The list unmounts when empty, so each new run of toasts is shown after any open sheet.
export function ToastHost() {
  const toasts = useSyncExternalStore(subscribe, getSnapshot)
  const ref = useRef<HTMLDivElement>(null)
  const count = toasts.length

  // A toast added while others are showing: if a sheet opened meanwhile, put the popover back on top.
  useEffect(() => {
    const el = ref.current
    if (!el || !document.querySelector('dialog[open]')) return
    el.hidePopover()
    el.showPopover()
  }, [count])

  if (count === 0) return null

  return createPortal(
    <div
      popover="manual"
      ref={(el) => {
        ref.current = el
        if (el && !el.matches(':popover-open')) el.showPopover()
      }}
      className="pointer-events-none fixed inset-auto m-0 overflow-visible border-0 bg-transparent p-0 top-4 right-4 z-[9999] flex flex-col gap-2.5 max-md:top-[calc(env(safe-area-inset-top)+10px)] max-md:right-auto max-md:left-1/2 max-md:w-max max-md:max-w-[calc(100vw-24px)] max-md:-translate-x-1/2 max-md:items-center"
      aria-live="polite"
    >
      {toasts.map((item) => (
        <Toast key={item.id} item={item} onDismiss={dismissToast} />
      ))}
    </div>,
    document.body,
  )
}
