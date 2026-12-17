import { useQuery } from '@tanstack/react-query'
import { getUsers } from '@stafy/api/generated/endpoints/users/users'
import { teamQueryKeys } from '@stafy/features/team/queryKeys'

export function useTeam() {
  return useQuery({
    queryKey: teamQueryKeys.roster,
    queryFn: () => getUsers().listUsers(),
  })
}
