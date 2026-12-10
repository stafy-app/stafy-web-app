import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getSettings } from '@stafy/api/generated/endpoints/settings/settings'
import type { AccountUpdateIn } from '@stafy/api/generated/endpoints/index.schemas'
import { adminQueryKeys } from '@stafy/features/admin/queryKeys'
import { auditQueryKeys } from '@stafy/features/audit/queryKeys'
import { authQueryKeys } from '@stafy/features/auth/queryKeys'
import { dashboardQueryKeys } from '@stafy/features/dashboard/queryKeys'
import { employeeProfileQueryKeys } from '@stafy/features/employee-profile/queryKeys'
import { personalWorkspaceQueryKeys } from '@stafy/features/personal-workspace/queryKeys'
import { reportQueryKeys } from '@stafy/features/reports/queryKeys'
import { teamQueryKeys } from '@stafy/features/team/queryKeys'
import { useProfile } from '@stafy/hooks/useProfile'

export function useUpdateAccount() {
  const queryClient = useQueryClient()
  const { data: profile } = useProfile()

  return useMutation({
    mutationFn: (data: AccountUpdateIn) => getSettings().updateMyAccount(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: authQueryKeys.profile })
      void queryClient.invalidateQueries({ queryKey: auditQueryKeys.all })
      void queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.company.all })
      void queryClient.invalidateQueries({ queryKey: personalWorkspaceQueryKeys.dashboard })
      void queryClient.invalidateQueries({ queryKey: reportQueryKeys.employee.all })
      void queryClient.invalidateQueries({ queryKey: teamQueryKeys.roster })
      void queryClient.invalidateQueries({ queryKey: teamQueryKeys.members.all })

      if (profile?.id != null) {
        void queryClient.invalidateQueries({
          queryKey: employeeProfileQueryKeys.summary.employee(profile.id),
        })
      }

      if (profile?.role === 'admin') {
        const companyId = profile.company_id
        void queryClient.invalidateQueries({ queryKey: adminQueryKeys.companies.all })
        void queryClient.invalidateQueries({ queryKey: adminQueryKeys.company(companyId) })
        void queryClient.invalidateQueries({ queryKey: adminQueryKeys.companyMembers.company(companyId) })
        void queryClient.invalidateQueries({ queryKey: adminQueryKeys.companySubscription(companyId) })
        void queryClient.invalidateQueries({ queryKey: adminQueryKeys.companySubscriptionEvents(companyId) })
      }
    },
  })
}
