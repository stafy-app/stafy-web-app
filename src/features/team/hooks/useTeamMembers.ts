import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getTeams } from '@stafy/api/generated/endpoints/teams/teams'
import { teamQueryKeys } from '@stafy/features/team/queryKeys'

export function useTeamMembers(year: number, month: number, enabled = true, keepPrevious = false) {
  return useQuery({
    queryKey: teamQueryKeys.members.month(year, month),
    queryFn: () => getTeams().listTeamMembers({ year, month }),
    enabled,
    placeholderData: keepPrevious ? keepPreviousData : undefined,
  })
}
