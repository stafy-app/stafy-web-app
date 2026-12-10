import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getSettings } from '@stafy/api/generated/endpoints/settings/settings'
import type { CompanyUpdateIn } from '@stafy/api/generated/endpoints/index.schemas'
import { adminQueryKeys } from '@stafy/features/admin/queryKeys'
import { auditQueryKeys } from '@stafy/features/audit/queryKeys'
import { authQueryKeys } from '@stafy/features/auth/queryKeys'
import { companySettingsQueryKeys } from '@stafy/features/company-settings/queryKeys'
import { reportQueryKeys } from '@stafy/features/reports/queryKeys'
import { useProfile } from '@stafy/hooks/useProfile'

export function useCompany() {
  return useQuery({
    queryKey: companySettingsQueryKeys.company,
    queryFn: () => getSettings().getMyCompany(),
  })
}

export function useUpdateCompany() {
  const queryClient = useQueryClient()
  const { data: profile } = useProfile()

  return useMutation({
    mutationFn: (data: CompanyUpdateIn) => getSettings().updateMyCompany(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: companySettingsQueryKeys.company })
      void queryClient.invalidateQueries({ queryKey: authQueryKeys.profile })
      void queryClient.invalidateQueries({ queryKey: auditQueryKeys.all })
      void queryClient.invalidateQueries({ queryKey: reportQueryKeys.employee.all })

      if (profile?.role === 'admin') {
        const companyId = profile.company_id
        void queryClient.invalidateQueries({ queryKey: adminQueryKeys.companies.all })
        void queryClient.invalidateQueries({ queryKey: adminQueryKeys.company(companyId) })
        void queryClient.invalidateQueries({ queryKey: adminQueryKeys.companySubscription(companyId) })
      }
    },
  })
}
