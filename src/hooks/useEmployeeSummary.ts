import { useQuery } from '@tanstack/react-query'
import { getUsers } from '@stafy/api/generated/endpoints/users/users'
import { employeeProfileQueryKeys } from '@stafy/features/employee-profile/queryKeys'
import { keepWhileSame } from '@stafy/lib/keepWhileSame'

export function useEmployeeSummary(employeeId: number, year: number, month: number, keepPrevious = false) {
  const queryKey = employeeProfileQueryKeys.summary.month(employeeId, year, month)
  return useQuery({
    queryKey,
    queryFn: () => getUsers().getEmployeeSummary(employeeId, { year, month }),
    placeholderData: keepPrevious ? keepWhileSame(queryKey, 2) : undefined,
  })
}
