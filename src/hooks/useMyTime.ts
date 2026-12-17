import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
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
  employeeProfileQueryKeys.timeEntries.all,
  employeeProfileQueryKeys.rates.all,
  employeeProfileQueryKeys.monthlyHistory.all,
  employeeProfileQueryKeys.summary.all,
  reportQueryKeys.employee.all,
  teamQueryKeys.members.all,
  dashboardQueryKeys.company.all,
] as const

export function invalidateTimeEntryQueries(queryClient: QueryClient) {
  for (const queryKey of TIME_ENTRY_AFFECTED_QUERY_KEYS) {
    void queryClient.invalidateQueries({ queryKey })
  }
}

export function useCreateTimeEntry() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: TimeEntryIn) => getTimeEntries().createTimeEntry(data),
    onSuccess: () => {
      invalidateTimeEntryQueries(queryClient)
      showToast('Pontaj salvat.')
    },
    onError: (error) => {
      const message =
        getApiError(error)?.code === 'time_entry_overlap'
          ? 'Intervalul se suprapune cu un alt pontaj al tău. Alege alt interval.'
          : getCodedErrorMessage(error, 'Nu am putut salva pontajul.')
      showToast(message, { tone: 'danger' })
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
    onSuccess: (_data, entryId) => {
      invalidateTimeEntryQueries(queryClient)
      showToast('Pontaj șters.', {
        action: {
          label: 'Înapoi',
          onClick: () => {
            getTimeEntries()
              .restoreTimeEntry(entryId)
              .then(() => {
                invalidateTimeEntryQueries(queryClient)
                showToast('Pontaj restaurat.')
              })
              .catch((error) => {
                const message =
                  getApiError(error)?.code === 'time_entry_overlap'
                    ? 'Între timp s-a făcut alt pontaj în acest interval, așa că nu l-am putut restaura.'
                    : getCodedErrorMessage(error, 'Nu am putut restaura pontajul.')
                showToast(message, { tone: 'danger' })
              })
          },
        },
      })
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
    mutationFn: ({ activityId, hourlyRateGross, validFrom }: { activityId: number; hourlyRateGross: string; validFrom?: string }) =>
      getSettings().updateMyHourlyRate({ activity_id: activityId, hourly_rate_gross: hourlyRateGross, valid_from: validFrom }),
    onSuccess: () => {
      invalidateMyRatesAndDashboard(queryClient, profile?.id)
      invalidateTimeEntryQueries(queryClient)
      showToast('Tarif actualizat.')
    },
    onError: (error) => {
      const code = getApiError(error)?.code
      showToast(
        code === 'rate_valid_from_in_future'
            ? 'Data nu poate fi în viitor.'
            : getCodedErrorMessage(error, 'Nu am putut actualiza tariful.'),
        { tone: 'danger' },
      )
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
