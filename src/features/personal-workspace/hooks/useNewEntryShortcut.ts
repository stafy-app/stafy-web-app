import { useEffect } from 'react'
import { useRouterState } from '@tanstack/react-router'
import { workspaceOf } from '@stafy/utils/workspaceMode'
import { useOpenEntryDialog } from '@stafy/features/personal-workspace/hooks/useOpenEntryDialog'

/** `N` opens the new-entry dialog in the personal workspace; ignored while typing or while another dialog is open. */
export function useNewEntryShortcut() {
  const personal = useRouterState({ select: (s) => workspaceOf(s.location.pathname) === 'personal' })
  const open = useOpenEntryDialog()
  useEffect(() => {
    if (!personal) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key?.toLowerCase() !== 'n' || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.repeat) return
      const el = e.target as HTMLElement | null
      if (el?.closest('input, textarea, select, [contenteditable="true"]') || document.querySelector('dialog[open]')) return
      e.preventDefault()
      open()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [personal, open])
}
