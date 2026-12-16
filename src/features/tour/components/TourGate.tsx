import { lazy, Suspense, useEffect } from 'react'
import { useRouterState } from '@tanstack/react-router'
import { useProfile } from '@stafy/hooks/useProfile'
import { isCompanyManager } from '@stafy/utils/companyRole'
import { startTour, useTourRequest, type TourKind } from '../tourStore'

const TourHost = lazy(() => import('./TourHost'))

// Each user gets each tour once, on the first visit to its home page; skipping counts as seen.
function useAutoKind(): TourKind | null {
  const { data: profile } = useProfile()
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  if (!profile) return null
  if (profile.role === 'employee') return !profile.personal_tour_seen_at && pathname === '/me' ? 'personal' : null
  if (isCompanyManager(profile.role) && profile.onboarding_completed)
    return !profile.company_tour_seen_at && pathname === '/' ? 'company' : null
  return null
}

export function TourGate() {
  const request = useTourRequest()
  const auto = useAutoKind()

  // Latch the automatic tour into the store so it survives leaving the home page (the activities step goes to Setări).
  useEffect(() => {
    if (auto && !request) startTour(auto)
  }, [auto, request])

  if (!request) return null
  return (
    <Suspense fallback={null}>
      <TourHost key={request} kind={request} />
    </Suspense>
  )
}
