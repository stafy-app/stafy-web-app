import { useNavigate, useSearch } from '@tanstack/react-router'
import { EntryDialog } from '@stafy/features/personal-workspace/components/EntryDialog'
import { useNewEntryShortcut } from '@stafy/features/personal-workspace/hooks/useNewEntryShortcut'
import { openEntryEditor, useEntryToEdit } from '@stafy/features/personal-workspace/editEntry'

/** Mounted once in `AppLayout` (also owns the `N` shortcut): `?entry=new` on any page opens the new-entry dialog; an entry handed to `openEntryEditor` opens it for correction. */
export function EntryDialogHost() {
  const navigate = useNavigate()
  useNewEntryShortcut()
  const { entry } = useSearch({ strict: false })
  const editing = useEntryToEdit()
  return (
    <EntryDialog
      open={entry === 'new' || editing !== null}
      entry={editing}
      onClose={() => {
        openEntryEditor(null)
        if (entry === 'new') void navigate({ to: '.', search: (prev) => ({ ...prev, entry: undefined }), replace: true })
      }}
    />
  )
}
