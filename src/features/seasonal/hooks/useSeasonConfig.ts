import { useQuery } from '@tanstack/react-query'
import { getSeason } from '@stafy/api/generated/endpoints/season/season'
import { seasonQueryKeys } from '@stafy/features/seasonal/queryKeys'
import { completeSeason } from '@stafy/features/seasonal/types'

/** The platform's seasonal config. Public endpoint: also works on the login page. Decoration never blocks the app, so a failure just means no effects. */
export function useSeasonConfig() {
  return useQuery({
    queryKey: seasonQueryKeys.config,
    queryFn: () => getSeason().getSeason(),
    select: completeSeason,
    staleTime: 5 * 60_000,
  })
}
