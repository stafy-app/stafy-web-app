import { useQuery } from '@tanstack/react-query'
import { getUsers } from '@stafy/api/generated/endpoints/users/users'
import { employeeProfileQueryKeys } from '@stafy/features/employee-profile/queryKeys'

export function useEmployeeTimeEntries(
  employeeId: number,
  year: number,
  month: number,
  activityId?: number,
  enabled = true,
) {
  return useQuery({
    queryKey: employeeProfileQueryKeys.timeEntries.month(employeeId, year, month, activityId),
    queryFn: () =>
      getUsers().listEmployeeTimeEntries(employeeId, {
        year,
        month,
        ...(activityId !== undefined ? { activity_id: activityId } : {}),
      }),
    enabled,
  })
}
