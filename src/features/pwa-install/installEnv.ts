import { useSyncExternalStore } from 'react'
import { showToast } from '@stafy/lib/toast'

export type InstallPlatform = 'ios' | 'android' | 'desktop'

// Not in lib.dom: Chromium's install prompt event.
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

// Module-level store (same shape as lib/toast.ts). `beforeinstallprompt` fires once, early, so the listener is
// registered when `main.tsx` imports this file, not when a component mounts.
let deferred: BeforeInstallPromptEvent | null = null
let installed = false
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred = e as BeforeInstallPromptEvent
    emit()
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    installed = true
    emit()
  })
}

const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true

export function detectPlatform(): InstallPlatform {
  const ua = navigator.userAgent
  // iPadOS reports as a Mac with touch.
  if (/iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios'
  return /android/i.test(ua) ? 'android' : 'desktop'
}

export type InstallBrowser = 'chromium' | 'safari' | 'firefox'

export function detectBrowser(): InstallBrowser {
  const ua = navigator.userAgent
  if (/firefox|fxios/i.test(ua)) return 'firefox'
  // Every Chromium-based browser (Chrome, Edge, Opera, Samsung Internet) names itself in the UA; Safari does not.
  return /safari/i.test(ua) && !/chrome|chromium|crios|edg|opr|samsungbrowser|android/i.test(ua) ? 'safari' : 'chromium'
}

// useSyncExternalStore needs a stable snapshot: derive it only from the module state.
let snapshot = { installed: false, canPrompt: false }
function getSnapshot() {
  const next = { installed: installed || isStandalone(), canPrompt: deferred !== null }
  if (next.installed !== snapshot.installed || next.canPrompt !== snapshot.canPrompt) snapshot = next
  return snapshot
}
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useInstall() {
  return useSyncExternalStore(subscribe, getSnapshot)
}

/** Opens the browser's own install dialog. Returns false when the browser offers none (iPhone, Safari, Firefox). */
export async function runInstallPrompt(): Promise<boolean> {
  const event = deferred
  if (!event) return false
  deferred = null // an event can be prompted only once
  await event.prompt()
  try {
    const { outcome } = await event.userChoice
    if (outcome === 'accepted') {
      installed = true
      showToast('Stafy a fost instalată', { tone: 'success', icon: 'check' })
    }
  } catch {
    // no choice reported: the browser fires the event again when it offers the prompt again
  }
  emit()
  return true
}
