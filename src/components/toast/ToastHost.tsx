import { createPortal } from 'react-dom'
import { useSyncExternalStore } from 'react'
import { Toast } from './Toast'
import { dismissToast, getSnapshot, subscribe } from '@stafy/lib/toast'

// Portaled to document.body so position: fixed can never be broken by a
// future ancestor with a transform/filter (e.g. inside AppLayout's main).
export function ToastHost() {
  const toasts = useSyncExternalStore(subscribe, getSnapshot)

  if (toasts.length === 0) return null

  return createPortal(
    <div
      className="pointer-events-none fixed top-4 right-4 z-[9999] flex flex-col gap-2.5 max-md:top-[calc(env(safe-area-inset-top)+10px)] max-md:right-auto max-md:left-1/2 max-md:w-max max-md:max-w-[calc(100vw-24px)] max-md:-translate-x-1/2 max-md:items-center"
      aria-live="polite"
    >
      {toasts.map((item) => (
        <Toast key={item.id} item={item} onDismiss={dismissToast} />
      ))}
    </div>,
    document.body,
  )
}
