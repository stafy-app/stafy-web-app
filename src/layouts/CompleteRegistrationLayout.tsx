import { Navigate, Outlet } from '@tanstack/react-router'
import { FullscreenLoader } from '@stafy/components/layout/FullscreenLoader'
import { AuthShell } from '@stafy/features/auth/components/AuthShell'
import { useAuth } from '@stafy/hooks/useAuth'

// Deliberately shallow gate — signed-in only, no useProfile() check. This
// page exists precisely for the case where no backend row (and therefore no
// profile) exists yet, so it can't depend on one the way AppLayout/
// OnboardingLayout do.
export function CompleteRegistrationLayout() {
  const { authResolved, firebaseUser } = useAuth()

  if (!authResolved) {
    return <FullscreenLoader />
  }

  if (!firebaseUser) {
    return <Navigate to="/login" />
  }

  return (
    <AuthShell>
      <Outlet />
    </AuthShell>
  )
}
