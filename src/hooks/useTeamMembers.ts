import { useQuery } from '@tanstack/react-query'
import { getTeams } from '@stafy/api/generated/endpoints/teams/teams'
import { teamQueryKeys } from '@stafy/features/team/queryKeys'

export function useTeamMembers(year: number, month: number) {
  return useQuery({
    queryKey: teamQueryKeys.members.month(year, month),
    queryFn: () => getTeams().listTeamMembers({ year, month }),
  })
}
