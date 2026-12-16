import { useNavigate } from '@tanstack/react-router'

/** Opens the install sheet on the current page (`?install=1`, read by `InstallHost`). */
export function useOpenInstallSheet() {
  const navigate = useNavigate()
  return () => void navigate({ to: '.', search: (prev) => ({ ...prev, install: 1 as const }) })
}
