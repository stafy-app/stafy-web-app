import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { getActivities } from '@stafy/api/generated/endpoints/activities/activities'
import type { ActivityCreateIn, ActivityUpdateIn } from '@stafy/api/generated/endpoints/index.schemas'
import { dashboardQueryKeys } from '@stafy/features/dashboard/queryKeys'
import { employeeProfileQueryKeys } from '@stafy/features/employee-profile/queryKeys'
import { companySettingsQueryKeys } from '@stafy/features/company-settings/queryKeys'
import { personalWorkspaceQueryKeys } from '@stafy/features/personal-workspace/queryKeys'
import { reportQueryKeys } from '@stafy/features/reports/queryKeys'
import { teamQueryKeys } from '@stafy/features/team/queryKeys'

const ACTIVITY_CATALOG_QUERY_KEYS = [
  companySettingsQueryKeys.activities,
  employeeProfileQueryKeys.rates.all,
] as const

const RENAMED_ACTIVITY_AFFECTED_QUERY_KEYS = [
  ...ACTIVITY_CATALOG_QUERY_KEYS,
  dashboardQueryKeys.company.all,
  employeeProfileQueryKeys.summary.all,
  employeeProfileQueryKeys.timeEntries.all,
  personalWorkspaceQueryKeys.hourlyRates,
  reportQueryKeys.employee.all,
  teamQueryKeys.members.all,
] as const

function invalidateActivityCatalogQueries(queryClient: QueryClient) {
  for (const queryKey of ACTIVITY_CATALOG_QUERY_KEYS) {
    void queryClient.invalidateQueries({ queryKey })
  }
}

function invalidateRenamedActivityQueries(queryClient: QueryClient) {
  for (const queryKey of RENAMED_ACTIVITY_AFFECTED_QUERY_KEYS) {
    void queryClient.invalidateQueries({ queryKey })
  }
}

export function useActivities() {
  return useQuery({
    queryKey: companySettingsQueryKeys.activities,
    queryFn: () => getActivities().listActivities(),
  })
}

export function useCreateActivity() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: ActivityCreateIn) => getActivities().createActivity(data),
    onSuccess: () => {
      invalidateActivityCatalogQueries(queryClient)
    },
  })
}

export function useDeleteActivity() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (activityId: number) => getActivities().deleteActivity(activityId),
    onSuccess: () => {
      invalidateActivityCatalogQueries(queryClient)
    },
  })
}

export function useUpdateActivity() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ activityId, data }: { activityId: number; data: ActivityUpdateIn }) =>
      getActivities().updateActivity(activityId, data),
    onSuccess: () => {
      invalidateRenamedActivityQueries(queryClient)
    },
  })
}
