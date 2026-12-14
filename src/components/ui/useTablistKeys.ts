import type { KeyboardEvent } from 'react'

/** Arrow / Home / End keys move between the tabs of a tablist; the focused tab is activated (automatic activation). */
export function onTablistKeyDown(e: KeyboardEvent<HTMLElement>) {
  const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End']
  if (!keys.includes(e.key)) return
  const tabs = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'))
  const current = tabs.indexOf(document.activeElement as HTMLButtonElement)
  if (current === -1) return
  e.preventDefault()
  const next =
    e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (current + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length
  tabs[next].focus()
  tabs[next].click()
}
