import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getAdmin } from '@stafy/api/generated/endpoints/admin/admin'
import { showToast } from '@stafy/lib/toast'
import { getCodedErrorMessage } from '@stafy/services/apiErrors'
import { seasonQueryKeys } from '@stafy/features/seasonal/queryKeys'
import type { SeasonConfig } from '@stafy/features/seasonal/types'

export function useSaveSeason() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (config: SeasonConfig) => getAdmin().updateAdminSeason(config),
    onSuccess: (saved) => {
      queryClient.setQueryData(seasonQueryKeys.config, saved)
      showToast('Sezonul a fost salvat.')
    },
    onError: (error) => {
      showToast(getCodedErrorMessage(error, 'Nu am putut salva sezonul.'), { tone: 'danger' })
    },
  })
}
