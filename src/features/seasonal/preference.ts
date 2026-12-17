// A user's own on/off choice for decorative effects; lives in the browser, not on the server.
const KEY = 'stafy-effects'
const EVENT = 'stafy-effects'

export function effectsEnabled(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off'
  } catch {
    return true
  }
}

export function setEffectsEnabled(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    // storage blocked: the choice only lasts until reload
  }
  window.dispatchEvent(new Event(EVENT))
}

export function subscribeEffects(listener: () => void) {
  window.addEventListener(EVENT, listener)
  window.addEventListener('storage', listener) // another tab
  return () => {
    window.removeEventListener(EVENT, listener)
    window.removeEventListener('storage', listener)
  }
}
