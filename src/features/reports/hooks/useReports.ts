import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { getReports } from '@stafy/api/generated/endpoints/reports/reports'
import { showToast } from '@stafy/lib/toast'
import { getCodedErrorMessage } from '@stafy/services/apiErrors'
import type { PayrollBonusSetIn } from '@stafy/api/generated/endpoints/index.schemas'
import { dashboardQueryKeys } from '@stafy/features/dashboard/queryKeys'
import { employeeProfileQueryKeys } from '@stafy/features/employee-profile/queryKeys'
import { reportQueryKeys } from '@stafy/features/reports/queryKeys'
import { teamQueryKeys } from '@stafy/features/team/queryKeys'

function invalidateBonusAffectedQueries(
  queryClient: QueryClient,
  employeeId: number,
  year: number,
  month: number,
) {
  void queryClient.invalidateQueries({ queryKey: reportQueryKeys.employee.month(employeeId, year, month) })
  void queryClient.invalidateQueries({ queryKey: employeeProfileQueryKeys.monthlyHistory.employee(employeeId) })
  void queryClient.invalidateQueries({ queryKey: employeeProfileQueryKeys.summary.month(employeeId, year, month) })
  void queryClient.invalidateQueries({ queryKey: teamQueryKeys.members.month(year, month) })
  void queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.company.month(year, month) })
}

export function useEmployeeReport(employeeId: number, year: number, month: number, enabled = true) {
  return useQuery({
    queryKey: reportQueryKeys.employee.month(employeeId, year, month),
    queryFn: () => getReports().getEmployeeReport(employeeId, { year, month }),
    enabled,
  })
}

export function useSetReportBonus(employeeId: number, year: number, month: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: PayrollBonusSetIn) =>
      getReports().setEmployeeBonus(employeeId, data, { year, month }),
    onSuccess: () => {
      invalidateBonusAffectedQueries(queryClient, employeeId, year, month)
      showToast('Bonus salvat.')
    },
    onError: (error) => {
      showToast(getCodedErrorMessage(error, 'Nu am putut salva bonusul.'), { tone: 'danger' })
    },
  })
}

export function useClearReportBonus(employeeId: number, year: number, month: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => getReports().clearEmployeeBonus(employeeId, { year, month }),
    onSuccess: () => {
      invalidateBonusAffectedQueries(queryClient, employeeId, year, month)
      showToast('Bonus șters.')
    },
    onError: (error) => {
      showToast(getCodedErrorMessage(error, 'Nu am putut șterge bonusul.'), { tone: 'danger' })
    },
  })
}
