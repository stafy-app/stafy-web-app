import { useQuery } from '@tanstack/react-query'
import { getUsers } from '@stafy/api/generated/endpoints/users/users'
import { employeeProfileQueryKeys } from '@stafy/features/employee-profile/queryKeys'

export function useEmployeeSummary(employeeId: number, year: number, month: number) {
  return useQuery({
    queryKey: employeeProfileQueryKeys.summary.month(employeeId, year, month),
    queryFn: () => getUsers().getEmployeeSummary(employeeId, { year, month }),
  })
}
