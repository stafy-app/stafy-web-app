import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getDataErasure } from '@stafy/api/generated/endpoints/data-erasure/data-erasure'
import { useAuth } from '@stafy/hooks/useAuth'
import { getErrorMessage } from '@stafy/services/apiErrors'
import { showToast } from '@stafy/lib/toast'

export function useDeleteCompanyData() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => getDataErasure().deleteCompanyData(),
    // Team, rates, entries, activities, audit and reports all change at once.
    onSuccess: () => {
      void queryClient.invalidateQueries()
      showToast('Datele companiei au fost șterse.')
    },
    onError: (error) =>
      showToast(getErrorMessage(error, 'Nu am putut șterge datele companiei.'), { tone: 'danger' }),
  })
}

export function useDeleteAccount() {
  const { logout } = useAuth()
  return useMutation({
    mutationFn: () => getDataErasure().deleteAccount(),
    // The session is gone with the account: sign out, which also clears the cache.
    onSuccess: () => logout(),
    onError: (error) =>
      showToast(getErrorMessage(error, 'Nu am putut șterge contul.'), { tone: 'danger' }),
  })
}
