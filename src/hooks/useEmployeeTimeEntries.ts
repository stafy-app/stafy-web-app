import { useQuery } from '@tanstack/react-query'
import { getUsers } from '@stafy/api/generated/endpoints/users/users'
import { employeeProfileQueryKeys } from '@stafy/features/employee-profile/queryKeys'
import { keepWhileSame } from '@stafy/lib/keepWhileSame'

export function useEmployeeTimeEntries(
  employeeId: number,
  year: number,
  month: number,
  activityId?: number,
  enabled = true,
  keepPrevious = false,
) {
  const queryKey = employeeProfileQueryKeys.timeEntries.month(employeeId, year, month, activityId)
  return useQuery({
    queryKey,
    queryFn: () =>
      getUsers().listEmployeeTimeEntries(employeeId, {
        year,
        month,
        ...(activityId !== undefined ? { activity_id: activityId } : {}),
      }),
    enabled,
    placeholderData: keepPrevious ? keepWhileSame(queryKey, 2) : undefined,
  })
}
