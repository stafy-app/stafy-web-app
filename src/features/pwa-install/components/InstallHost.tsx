import { useNavigate, useSearch } from '@tanstack/react-router'
import { InstallSheet } from '@stafy/features/pwa-install/components/InstallSheet'

/** Mounted once in `AppLayout`: `?install=1` on any page opens the install sheet (user menu, Setări, command palette). */
export function InstallHost() {
  const navigate = useNavigate()
  const { install } = useSearch({ strict: false })
  return (
    <InstallSheet
      open={install === 1}
      onClose={() => void navigate({ to: '.', search: (prev) => ({ ...prev, install: undefined }), replace: true })}
    />
  )
}
