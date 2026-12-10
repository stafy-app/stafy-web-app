import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getUsers } from '@stafy/api/generated/endpoints/users/users'
import { getSettings } from '@stafy/api/generated/endpoints/settings/settings'
import { employeeProfileQueryKeys } from '@stafy/features/employee-profile/queryKeys'
import { personalWorkspaceQueryKeys } from '@stafy/features/personal-workspace/queryKeys'

export function useEmployeeRates(employeeId: number, year: number, month: number) {
  return useQuery({
    queryKey: employeeProfileQueryKeys.rates.month(employeeId, year, month),
    queryFn: () => getUsers().listEmployeeHourlyRates(employeeId, { year, month }),
  })
}

export function useSetEmployeeRate(employeeId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ activityId, hourlyRateGross }: { activityId: number; hourlyRateGross: string }) =>
      getUsers().setEmployeeHourlyRate(employeeId, activityId, { hourly_rate_gross: hourlyRateGross }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: employeeProfileQueryKeys.rates.employee(employeeId) })
    },
  })
}

// Manager/admin viewing their own row via /team/{ownId}: setEmployeeHourlyRate rejects
// self (get_user_by_id_in_company only matches role=="employee"), so this routes the
// same { activityId, hourlyRateGross } shape through the self-service upsert instead —
// same upsert semantics (activate + edit in one call), same RatesTab UI, just a
// different backend call, invalidating this same employee-scoped query key so the tab
// refreshes identically either way.
export function useActivateOwnRateInEmployeeView(employeeId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ activityId, hourlyRateGross }: { activityId: number; hourlyRateGross: string }) =>
      getSettings().activateMyHourlyRate({ activity_id: activityId, hourly_rate_gross: hourlyRateGross }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: employeeProfileQueryKeys.rates.employee(employeeId) })
      void queryClient.invalidateQueries({ queryKey: personalWorkspaceQueryKeys.hourlyRates })
      void queryClient.invalidateQueries({ queryKey: personalWorkspaceQueryKeys.dashboard })
    },
  })
}
