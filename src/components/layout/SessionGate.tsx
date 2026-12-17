import type { ReactNode } from 'react'
import { Navigate } from '@tanstack/react-router'
import { FullscreenLoader } from '@stafy/components/layout/FullscreenLoader'
import { useAuth } from '@stafy/hooks/useAuth'
import { useProfile } from '@stafy/hooks/useProfile'
import { AccessBlockedScreen } from '@stafy/components/layout/AccessBlockedScreen'
import { LegalAcceptanceScreen } from '@stafy/components/layout/LegalAcceptanceScreen'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'
import { getApiError, getErrorMessage } from '@stafy/services/apiErrors'
import { ACCESS_BLOCKED_MESSAGES } from '@stafy/utils/authError'
import type { UserOut } from '@stafy/api/generated/endpoints/index.schemas'

interface SessionGateProps {
  children: (profile: UserOut) => ReactNode
}

// Shared first gate of every authenticated shell (`AppLayout`, `AdminLayout`):
// auth resolved, signed in, backend row exists, profile loaded. Role- and
// onboarding-specific routing stays in the layout that renders this.
export function SessionGate({ children }: SessionGateProps) {
  const { authResolved, firebaseUser } = useAuth()
  const profileQuery = useProfile()
  const { data: profile, isLoading: isProfileLoading, error: profileError } = profileQuery

  if (!authResolved) {
    return <FullscreenLoader />
  }

  if (!firebaseUser) {
    return <Navigate to="/login" />
  }

  // Signed into Firebase but the backend has no row for this account yet — an
  // interrupted registration. GET /profile 404s; recover via the
  // complete-registration flow instead of spinning on FullscreenLoader forever.
  const profileStatus = (profileError as { response?: { status?: number } } | null)?.response?.status
  if (profileStatus === 404) {
    return <Navigate to="/complete-registration" />
  }

  // The backend refuses a blocked account or a suspended company with a dedicated 403 code.
  const blockedCode = getApiError(profileError)?.code
  if (blockedCode && blockedCode in ACCESS_BLOCKED_MESSAGES) {
    return <AccessBlockedScreen message={ACCESS_BLOCKED_MESSAGES[blockedCode]} />
  }

  if (profileError && !profile) {
    return (
      <main className="flex min-h-dvh items-center justify-center p-4">
        <div className="w-full max-w-lg">
          <QueryFeedback
            kind="error"
            message={getErrorMessage(profileError, 'Nu am putut încărca profilul contului.')}
            onRetry={() => void profileQuery.refetch()}
            isRetrying={profileQuery.isFetching}
          />
        </div>
      </main>
    )
  }

  if (isProfileLoading || !profile) {
    return <FullscreenLoader />
  }

  if (profile.needs_legal_acceptance) {
    return <LegalAcceptanceScreen />
  }

  return (
    <>
      {profileError && (
        <div className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+10px)] z-50 mx-auto w-[calc(100%-1.5rem)] max-w-xl">
          <div className="pointer-events-auto drop-in">
            <QueryFeedback
              floating
              kind="warning"
              message="Nu am putut actualiza profilul. Aplicația folosește ultimele date încărcate."
              onRetry={() => void profileQuery.refetch()}
              isRetrying={profileQuery.isFetching}
            />
          </div>
        </div>
      )}
      {children(profile)}
    </>
  )
}
