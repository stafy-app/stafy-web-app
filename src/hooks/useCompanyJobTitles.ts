import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getCompanyJobTitles } from '@stafy/api/generated/endpoints/company-job-titles/company-job-titles'
import type {
  CompanyJobTitleCreateIn,
  CompanyJobTitleUpdateIn,
} from '@stafy/api/generated/endpoints/index.schemas'
import { companySettingsQueryKeys } from '@stafy/features/company-settings/queryKeys'

export function useCompanyJobTitles() {
  return useQuery({
    queryKey: companySettingsQueryKeys.jobTitles,
    queryFn: () => getCompanyJobTitles().listCompanyJobTitles(),
  })
}

export function useCreateCompanyJobTitle() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CompanyJobTitleCreateIn) => getCompanyJobTitles().createCompanyJobTitle(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: companySettingsQueryKeys.jobTitles })
    },
  })
}

export function useUpdateCompanyJobTitle() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ jobTitleId, data }: { jobTitleId: number; data: CompanyJobTitleUpdateIn }) =>
      getCompanyJobTitles().updateCompanyJobTitle(jobTitleId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: companySettingsQueryKeys.jobTitles })
    },
  })
}

export function useDeleteCompanyJobTitle() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (jobTitleId: number) => getCompanyJobTitles().deleteCompanyJobTitle(jobTitleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: companySettingsQueryKeys.jobTitles })
    },
  })
}
