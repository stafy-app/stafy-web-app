import '@stafy/components/layout/layout.css'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { Check, WifiOff } from 'lucide-react'

const subscribe = (cb: () => void) => {
  window.addEventListener('online', cb)
  window.addEventListener('offline', cb)
  return () => {
    window.removeEventListener('online', cb)
    window.removeEventListener('offline', cb)
  }
}

/** Warns while the device is offline (the app has no offline writes); briefly confirms on return. */
export function OfflineBanner() {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine)
  const [restored, setRestored] = useState(false)

  // Event handlers set state, not the effect body: the confirmation shows only after a real offline→online change.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const onOnline = () => {
      setRestored(true)
      timer = setTimeout(() => setRestored(false), 2600)
    }
    const onOffline = () => {
      clearTimeout(timer)
      setRestored(false)
    }
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  if (online && !restored) return null
  return (
    <div
      role="status"
      aria-live="polite"
      className={`shadow-float fixed bottom-[calc(60px+env(safe-area-inset-bottom)+26px)] left-1/2 z-[90] flex max-w-[calc(100vw-24px)] -translate-x-1/2 animate-[offline-in_360ms_cubic-bezier(0.32,0.72,0,1)] items-center gap-2.5 rounded-full py-2 pl-2.5 pr-3.5 text-[13.5px] font-semibold motion-reduce:animate-none md:bottom-6 ${
        online ? 'bg-[color-mix(in_srgb,var(--color-success)_16%,var(--color-surface))] text-ink' : 'bg-ink text-surface'
      }`}
    >
      <span
        aria-hidden
        className={`flex h-[26px] w-[26px] flex-shrink-0 items-center justify-center rounded-full ${
          online ? 'bg-success text-success-content' : 'bg-surface/15 text-surface'
        }`}
      >
        {online ? <Check className="h-3.5 w-3.5" /> : <WifiOff className="h-[15px] w-[15px]" />}
      </span>
      <span className="truncate">
        {online ? (
          'Conexiune restabilită'
        ) : (
          <>
            Ești offline <span className="font-medium opacity-70">· modificările nu se salvează</span>
          </>
        )}
      </span>
    </div>
  )
}