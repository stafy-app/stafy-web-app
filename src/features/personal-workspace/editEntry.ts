import { useSyncExternalStore } from 'react'
import type { TimeEntryOut } from '@stafy/api/generated/endpoints/index.schemas'

/** An entry to correct in the entry dialog, requested from outside a page (the "Editează" of the timer's toast). */
let current: TimeEntryOut | null = null
const listeners = new Set<() => void>()

export function openEntryEditor(entry: TimeEntryOut | null) {
  current = entry
  listeners.forEach((l) => l())
}

export function useEntryToEdit(): TimeEntryOut | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => current,
  )
}
