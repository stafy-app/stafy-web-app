import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { getUsers } from '@stafy/api/generated/endpoints/users/users'
import { showToast } from '@stafy/lib/toast'
import { getCodedErrorMessage } from '@stafy/services/apiErrors'
import { dashboardQueryKeys } from '@stafy/features/dashboard/queryKeys'
import { employeeProfileQueryKeys } from '@stafy/features/employee-profile/queryKeys'
import { reportQueryKeys } from '@stafy/features/reports/queryKeys'
import { teamQueryKeys } from '@stafy/features/team/queryKeys'

function invalidateEmployeeSummary(queryClient: QueryClient, employeeId: number) {
  void queryClient.invalidateQueries({ queryKey: employeeProfileQueryKeys.summary.employee(employeeId) })
}

function invalidateEmployeeRoster(queryClient: QueryClient, employeeId: number) {
  invalidateEmployeeSummary(queryClient, employeeId)
  void queryClient.invalidateQueries({ queryKey: teamQueryKeys.members.all })
}

function invalidateEmployeeStatus(queryClient: QueryClient, employeeId: number) {
  invalidateEmployeeRoster(queryClient, employeeId)
  void queryClient.invalidateQueries({ queryKey: teamQueryKeys.roster })
  void queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.company.all })
}

function invalidateEmployeeRemoval(queryClient: QueryClient, employeeId: number) {
  void queryClient.invalidateQueries({ queryKey: employeeProfileQueryKeys.summary.employee(employeeId) })
  void queryClient.invalidateQueries({ queryKey: employeeProfileQueryKeys.timeEntries.employee(employeeId) })
  void queryClient.invalidateQueries({ queryKey: employeeProfileQueryKeys.rates.employee(employeeId) })
  void queryClient.invalidateQueries({ queryKey: employeeProfileQueryKeys.monthlyHistory.employee(employeeId) })
  void queryClient.invalidateQueries({ queryKey: reportQueryKeys.employee.employee(employeeId) })
  void queryClient.invalidateQueries({ queryKey: teamQueryKeys.members.all })
  void queryClient.invalidateQueries({ queryKey: teamQueryKeys.roster })
  void queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.company.all })
}

export function useUpdateEmployeeJobTitle(employeeId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (jobTitle: string) =>
      getUsers().updateEmployeeJobTitle(employeeId, { job_title: jobTitle }),
    onSuccess: () => {
      invalidateEmployeeRoster(queryClient, employeeId)
      showToast('Funcție actualizată.')
    },
    onError: (error) => {
      showToast(getCodedErrorMessage(error, 'Nu am putut schimba funcția.'), { tone: 'danger' })
    },
  })
}

export function useSuspendEmployee(employeeId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => getUsers().suspendEmployee(employeeId),
    onSuccess: () => {
      invalidateEmployeeStatus(queryClient, employeeId)
      showToast('Angajat suspendat.')
    },
    onError: (error) => {
      showToast(getCodedErrorMessage(error, 'Nu am putut suspenda angajatul.'), { tone: 'danger' })
    },
  })
}

export function useReactivateEmployee(employeeId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => getUsers().reactivateEmployee(employeeId),
    onSuccess: () => {
      invalidateEmployeeStatus(queryClient, employeeId)
      showToast('Angajat reactivat.')
    },
    onError: (error) => {
      showToast(getCodedErrorMessage(error, 'Nu am putut reactiva angajatul.'), { tone: 'danger' })
    },
  })
}

export function useRemoveFromCompany(employeeId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => getUsers().removeMember(employeeId),
    onSuccess: () => {
      invalidateEmployeeRemoval(queryClient, employeeId)
      showToast('Membru eliminat din companie.')
    },
    onError: (error) => {
      showToast(getCodedErrorMessage(error, 'Nu am putut elimina membrul din companie.'), { tone: 'danger' })
    },
  })
}
