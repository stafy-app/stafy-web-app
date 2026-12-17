import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getUsers } from '@stafy/api/generated/endpoints/users/users'
import { authQueryKeys } from '@stafy/features/auth/queryKeys'
import type { UserOut } from '@stafy/api/generated/endpoints/index.schemas'
import type { TourKind } from '../tourStore'

/** Sets the flag in the cached profile at once (so the auto-start check sees it) and tells the server. */
export function useMarkTourSeen() {
  const queryClient = useQueryClient()
  const mutation = useMutation({ mutationFn: (kind: TourKind) => getUsers().markTourSeen(kind) })

  return (kind: TourKind) => {
    queryClient.setQueryData<UserOut>(authQueryKeys.profile, (profile) =>
      profile ? { ...profile, [`${kind}_tour_seen_at`]: new Date().toISOString() } : profile,
    )
    mutation.mutate(kind)
  }
}
