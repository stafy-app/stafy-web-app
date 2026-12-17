import { useNavigate } from '@tanstack/react-router'

/** Opens the new-entry dialog on the current page (`?entry=new`, read by `EntryDialogHost`). */
export function useOpenEntryDialog() {
  const navigate = useNavigate()
  return () => void navigate({ to: '.', search: (prev) => ({ ...prev, entry: 'new' as const }) })
}
