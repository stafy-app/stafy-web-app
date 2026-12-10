import { useQuery } from '@tanstack/react-query'
import { getDashboard } from '@stafy/api/generated/endpoints/dashboard/dashboard'
import { dashboardQueryKeys } from '@stafy/features/dashboard/queryKeys'

export function useCompanyDashboard(year: number, month: number) {
  return useQuery({
    queryKey: dashboardQueryKeys.company.month(year, month),
    queryFn: () => getDashboard().getCompanyDashboard({ year, month }),
  })
}
