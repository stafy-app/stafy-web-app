import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getDashboard } from '@stafy/api/generated/endpoints/dashboard/dashboard'
import { dashboardQueryKeys } from '@stafy/features/dashboard/queryKeys'

export function useCompanyDashboard(year: number, month: number, keepPrevious = false) {
  return useQuery({
    queryKey: dashboardQueryKeys.company.month(year, month),
    queryFn: () => getDashboard().getCompanyDashboard({ year, month }),
    placeholderData: keepPrevious ? keepPreviousData : undefined,
  })
}

export function useCompanyBreakdown(year: number, month: number, keepPrevious = false) {
  return useQuery({
    queryKey: dashboardQueryKeys.company.breakdown(year, month),
    queryFn: () => getDashboard().getCompanyBreakdown({ year, month }),
    placeholderData: keepPrevious ? keepPreviousData : undefined,
  })
}

export function useCompanyEvolution(year: number, month: number, months: number) {
  return useQuery({
    queryKey: dashboardQueryKeys.company.evolution(year, month, months),
    queryFn: () => getDashboard().getCompanyEvolution({ year, month, months }),
    placeholderData: keepPreviousData,
  })
}
