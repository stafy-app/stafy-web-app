import { useSyncExternalStore } from 'react'

export type TourKind = 'company' | 'personal'

// Module-level store (same shape as lib/toast.ts): the user menu starts a tour, the lazy-loaded host reads it.
let request: TourKind | null = null
let resumeAt: number | null = null
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((listener) => listener())
}
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function startTour(kind: TourKind) {
  request = kind
  resumeAt = null
  emit()
}

/** Tour ended or was closed: forget the request and any pause. */
export function endTour() {
  request = null
  resumeAt = null
  emit()
}

/** Tour paused on a step that needs the user to act elsewhere; `index` is the step to continue with. */
export function pauseTour(index: number) {
  resumeAt = index
  emit()
}

export function clearPause() {
  resumeAt = null
  emit()
}

export const useTourRequest = () => useSyncExternalStore(subscribe, () => request)
export const useTourResume = () => useSyncExternalStore(subscribe, () => resumeAt)
