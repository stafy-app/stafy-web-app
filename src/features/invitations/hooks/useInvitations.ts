import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getInvitations } from '@stafy/api/generated/endpoints/invitations/invitations'
import type { InvitationIn } from '@stafy/api/generated/endpoints/index.schemas'
import { getApiError, getCodedErrorMessage } from '@stafy/services/apiErrors'
import { showToast } from '@stafy/lib/toast'
import { dashboardQueryKeys } from '@stafy/features/dashboard/queryKeys'
import { invitationQueryKeys } from '@stafy/features/invitations/queryKeys'

const ERROR_MESSAGES: Record<string, string> = {
  invitation_already_pending: 'Există deja o invitație în așteptare pentru acest email.',
  invitation_not_actionable: 'Această invitație nu mai poate fi modificată.',
  invitation_not_found: 'Invitația nu a fost găsită.',
  invitation_role_not_allowed: 'Doar owner-ul companiei poate invita manageri.',
  owner_has_team: 'Ai deja o echipă proprie. Cât timp o conduci, nu poți intra în altă companie.',
}

function invitationErrorMessage(error: unknown, fallback: string): string {
  const code = getApiError(error)?.code
  return (code && ERROR_MESSAGES[code]) || getCodedErrorMessage(error, fallback)
}

export function useInvitations() {
  return useQuery({
    queryKey: invitationQueryKeys.sent,
    queryFn: () => getInvitations().listInvitations(),
  })
}

export function useSendInvitation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: InvitationIn) => getInvitations().createInvitation(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: invitationQueryKeys.sent })
      void queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.company.all })
      showToast('Invitație trimisă.')
    },
    onError: (error) => {
      showToast(invitationErrorMessage(error, 'Nu am putut trimite invitația.'), {
        tone: 'danger',
      })
    },
  })
}

export function useResendInvitation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ invitationId }: { invitationId: string; wasExpired: boolean }) =>
      getInvitations().resendInvitation(invitationId),
    onSuccess: (_result, { wasExpired }) => {
      void queryClient.invalidateQueries({ queryKey: invitationQueryKeys.sent })
      if (wasExpired) {
        // Resending an expired invitation moves it back to pending.
        void queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.company.all })
      }
      showToast('Invitație retrimisă.')
    },
    onError: (error) => {
      showToast(invitationErrorMessage(error, 'Nu am putut retrimite invitația.'), {
        tone: 'danger',
      })
    },
  })
}

export function useCancelInvitation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ invitationId }: { invitationId: string; wasPending: boolean }) =>
      getInvitations().cancelInvitation(invitationId),
    onSuccess: (_result, { wasPending }) => {
      void queryClient.invalidateQueries({ queryKey: invitationQueryKeys.sent })
      if (wasPending) {
        void queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.company.all })
      }
      showToast('Invitație anulată.')
    },
    onError: (error) => {
      showToast(invitationErrorMessage(error, 'Nu am putut anula invitația.'), {
        tone: 'danger',
      })
    },
  })
}

export function useMyInvitations() {
  return useQuery({
    queryKey: invitationQueryKeys.received,
    queryFn: () => getInvitations().listMyInvitations(),
  })
}

export function useAcceptInvitation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (invitationId: string) => getInvitations().acceptInvitation(invitationId),
    onSuccess: () => {
      // Accepting the first external invitation can change the active company.
      // Query keys are not company-scoped, so stale every cached read model before
      // any route under the newly active company can reuse it.
      void queryClient.invalidateQueries()
      showToast('Bun venit în echipă!')
    },
    onError: (error) => {
      showToast(invitationErrorMessage(error, 'Nu am putut accepta invitația.'), {
        tone: 'danger',
      })
    },
  })
}

export function useRejectInvitation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (invitationId: string) => getInvitations().rejectInvitation(invitationId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: invitationQueryKeys.received })
      showToast('Invitație respinsă.')
    },
    onError: (error) => {
      showToast(invitationErrorMessage(error, 'Nu am putut respinge invitația.'), {
        tone: 'danger',
      })
    },
  })
}
