import { useSyncExternalStore } from 'react'

// Module-level store (same shape as features/tour/tourStore.ts): the sidebar trigger and Ctrl/⌘ K both open the palette.
let open = false
const listeners = new Set<() => void>()
function set(next: boolean) {
  if (open === next) return
  open = next
  listeners.forEach((l) => l())
}
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const openPalette = () => set(true)
export const closePalette = () => set(false)
export const togglePalette = () => set(!open)
export const usePaletteOpen = () => useSyncExternalStore(subscribe, () => open)

export const IS_MAC = typeof navigator !== 'undefined' && /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent)
export const PALETTE_KEY = IS_MAC ? '⌘K' : 'Ctrl K'
