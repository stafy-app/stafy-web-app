import { useQuery } from '@tanstack/react-query'
import { getUsers } from '@stafy/api/generated/endpoints/users/users'
import { employeeProfileQueryKeys } from '@stafy/features/employee-profile/queryKeys'

export function useEmployeeMonthlyHistory(employeeId: number, months = 5) {
  return useQuery({
    queryKey: employeeProfileQueryKeys.monthlyHistory.window(employeeId, months),
    queryFn: () => getUsers().getEmployeeMonthlyHistory(employeeId, { months }),
  })
}
