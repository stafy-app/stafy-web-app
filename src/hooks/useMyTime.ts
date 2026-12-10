import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { getDashboard } from '@stafy/api/generated/endpoints/dashboard/dashboard'
import { getTimeEntries } from '@stafy/api/generated/endpoints/time-entries/time-entries'
import { getSettings } from '@stafy/api/generated/endpoints/settings/settings'
import type {
  TimeEntryIn,
  TimeEntryUpdateIn,
  UserActivityCreate,
} from '@stafy/api/generated/endpoints/index.schemas'
import { showToast } from '@stafy/lib/toast'
import { getApiError, getCodedErrorMessage } from '@stafy/services/apiErrors'
import { useProfile } from '@stafy/hooks/useProfile'
import { dashboardQueryKeys } from '@stafy/features/dashboard/queryKeys'
import { companySettingsQueryKeys } from '@stafy/features/company-settings/queryKeys'
import { employeeProfileQueryKeys } from '@stafy/features/employee-profile/queryKeys'
import { personalWorkspaceQueryKeys } from '@stafy/features/personal-workspace/queryKeys'
import { reportQueryKeys } from '@stafy/features/reports/queryKeys'
import { teamQueryKeys } from '@stafy/features/team/queryKeys'

const TIME_ENTRY_AFFECTED_QUERY_KEYS = [
  personalWorkspaceQueryKeys.dashboard,
  employeeProfileQueryKeys.timeEntries.all,
  employeeProfileQueryKeys.rates.all,
  employeeProfileQueryKeys.monthlyHistory.all,
  employeeProfileQueryKeys.summary.all,
  reportQueryKeys.employee.all,
  teamQueryKeys.members.all,
  dashboardQueryKeys.company.all,
] as const

function invalidateTimeEntryQueries(queryClient: QueryClient) {
  for (const queryKey of TIME_ENTRY_AFFECTED_QUERY_KEYS) {
    void queryClient.invalidateQueries({ queryKey })
  }
}

export function useMyDashboard(enabled = true) {
  return useQuery({
    queryKey: personalWorkspaceQueryKeys.dashboard,
    queryFn: () => getDashboard().getMyDashboard(),
    enabled,
  })
}

export function useCreateTimeEntry() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: TimeEntryIn) => getTimeEntries().createTimeEntry(data),
    onSuccess: () => {
      invalidateTimeEntryQueries(queryClient)
      showToast('Pontaj salvat.')
    },
    onError: () => {
      showToast('Nu am putut salva pontajul.', { tone: 'danger' })
    },
  })
}

export function useUpdateTimeEntry() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ entryId, data }: { entryId: number; data: TimeEntryUpdateIn }) =>
      getTimeEntries().updateTimeEntry(entryId, data),
    onSuccess: () => {
      invalidateTimeEntryQueries(queryClient)
      showToast('Pontaj corectat.')
    },
    onError: (error) => {
      const message =
        getApiError(error)?.code === 'time_entry_overlap'
          ? 'Noul interval se suprapune cu un alt pontaj al acestei persoane. Alege alt interval.'
          : getCodedErrorMessage(error, 'Nu am putut corecta pontajul.')
      showToast(message, { tone: 'danger' })
    },
  })
}

export function useDeleteTimeEntry() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (entryId: number) => getTimeEntries().deleteTimeEntry(entryId),
    onSuccess: () => {
      invalidateTimeEntryQueries(queryClient)
      showToast('Pontaj șters.')
    },
    onError: () => {
      showToast('Nu am putut șterge pontajul.', { tone: 'danger' })
    },
  })
}

export function useMyHourlyRates() {
  return useQuery({
    queryKey: personalWorkspaceQueryKeys.hourlyRates,
    queryFn: () => getSettings().listMyHourlyRates(),
  })
}

function invalidateMyRatesAndDashboard(queryClient: QueryClient, employeeId?: number | null) {
  void queryClient.invalidateQueries({ queryKey: personalWorkspaceQueryKeys.hourlyRates })
  void queryClient.invalidateQueries({ queryKey: personalWorkspaceQueryKeys.dashboard })
  if (employeeId !== undefined && employeeId !== null) {
    void queryClient.invalidateQueries({ queryKey: employeeProfileQueryKeys.rates.employee(employeeId) })
  }
}

function invalidateMyActivityCatalogQueries(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: companySettingsQueryKeys.activities })
  void queryClient.invalidateQueries({ queryKey: employeeProfileQueryKeys.rates.all })
}

export function useUpdateMyHourlyRate() {
  const queryClient = useQueryClient()
  const { data: profile } = useProfile()

  return useMutation({
    mutationFn: ({ activityId, hourlyRateGross }: { activityId: number; hourlyRateGross: string }) =>
      getSettings().updateMyHourlyRate({ activity_id: activityId, hourly_rate_gross: hourlyRateGross }),
    onSuccess: () => {
      invalidateMyRatesAndDashboard(queryClient, profile?.id)
      showToast('Tarif actualizat.')
    },
    onError: () => {
      showToast('Nu am putut actualiza tariful.', { tone: 'danger' })
    },
  })
}

export function useCreateMyActivity() {
  const queryClient = useQueryClient()
  const { data: profile } = useProfile()

  return useMutation({
    mutationFn: (data: UserActivityCreate) => getSettings().createMyActivity(data),
    onSuccess: () => {
      invalidateMyRatesAndDashboard(queryClient, profile?.id)
      invalidateMyActivityCatalogQueries(queryClient)
      showToast('Activitate adăugată.')
    },
    onError: () => {
      showToast('Nu am putut adăuga activitatea.', { tone: 'danger' })
    },
  })
}

export function useDeleteMyActivity() {
  const queryClient = useQueryClient()
  const { data: profile } = useProfile()

  return useMutation({
    mutationFn: (activityId: number) => getSettings().deleteMyActivity(activityId),
    onSuccess: () => {
      invalidateMyRatesAndDashboard(queryClient, profile?.id)
      invalidateMyActivityCatalogQueries(queryClient)
      showToast('Activitate ștearsă.')
    },
    onError: () => {
      showToast('Nu am putut șterge activitatea.', { tone: 'danger' })
    },
  })
}
