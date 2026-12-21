import { Navigate, Outlet } from '@tanstack/react-router'
import { FullscreenLoader } from '@stafy/components/layout/FullscreenLoader'
import { AuthShell } from '@stafy/features/auth/components/AuthShell'
import { useAuth } from '@stafy/hooks/useAuth'
import { useProfile } from '@stafy/hooks/useProfile'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'
import { getApiError, getErrorMessage } from '@stafy/services/apiErrors'
import { AccessBlockedScreen } from '@stafy/components/layout/AccessBlockedScreen'
import { ACCESS_BLOCKED_MESSAGES } from '@stafy/utils/authError'

// Manager/admin only in practice — employees get onboarding_completed=true
// at register time (no separate step, see UserRepository.create_firebase_user),
// so they never land here with onboarding_completed: false.
export function OnboardingLayout() {
  const { authResolved, firebaseUser } = useAuth()
  const profileQuery = useProfile()
  const { data: profile, isLoading: isProfileLoading, error: profileError } = profileQuery

  if (!authResolved) {
    return <FullscreenLoader />
  }

  if (!firebaseUser) {
    return <Navigate to="/login" />
  }

  const profileStatus = (profileError as { response?: { status?: number } } | null)?.response?.status
  if (profileStatus === 404) {
    return <Navigate to="/complete-registration" />
  }

  const blockedCode = getApiError(profileError)?.code
  if (blockedCode && blockedCode in ACCESS_BLOCKED_MESSAGES) {
    return <AccessBlockedScreen message={ACCESS_BLOCKED_MESSAGES[blockedCode]} />
  }

  if (profileError && !profile) {
    return (
      <AuthShell>
        <QueryFeedback
          kind="error"
          message={getErrorMessage(profileError, 'Nu am putut încărca profilul contului.')}
          onRetry={() => void profileQuery.refetch()}
          isRetrying={profileQuery.isFetching}
        />
      </AuthShell>
    )
  }

  if (isProfileLoading || !profile) {
    return <FullscreenLoader />
  }

  if (profile.onboarding_completed) {
    return <Navigate to={profile.role === 'employee' ? '/me' : '/'} />
  }

  return (
    <AuthShell>
      {profileError && (
        <QueryFeedback
          kind="warning"
          message="Nu am putut actualiza profilul. Sunt afișate ultimele date încărcate."
          onRetry={() => void profileQuery.refetch()}
          isRetrying={profileQuery.isFetching}
        />
      )}
      <Outlet />
    </AuthShell>
  )
}
