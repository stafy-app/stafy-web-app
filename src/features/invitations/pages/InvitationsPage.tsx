import { useMemo } from 'react'
import { useTopBar } from '@stafy/hooks/useTopBar'
import { useInvitations } from '@stafy/features/invitations/hooks/useInvitations'
import { InvitationForm } from '@stafy/features/invitations/components/InvitationForm'
import { InvitationsTable } from '@stafy/features/invitations/components/InvitationsTable'
import { KpiCard } from '@stafy/components/dashboard/KpiCard'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'
import { ICONS } from '@stafy/lib/icons'
import { getErrorMessage } from '@stafy/services/apiErrors'

export default function InvitationsPage() {
  useTopBar({ title: 'Invitații', subtitle: 'Cine a fost invitat și ce a răspuns' })

  const invitationsQuery = useInvitations()
  const { data } = invitationsQuery

  const counts = useMemo(() => {
    const invitations = data?.data ?? []
    return {
      pending: invitations.filter((i) => i.status === 'pending').length,
      accepted: invitations.filter((i) => i.status === 'accepted').length,
      expired: invitations.filter((i) => i.status === 'expired').length,
    }
  }, [data])

  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-5">
      <InvitationForm />

      {invitationsQuery.isLoading && (
        <QueryFeedback kind="loading" message="Se încarcă invitațiile…" />
      )}
      {invitationsQuery.isError && !data && (
        <QueryFeedback
          kind="error"
          message={getErrorMessage(invitationsQuery.error, 'Nu am putut încărca invitațiile.')}
          onRetry={() => void invitationsQuery.refetch()}
          isRetrying={invitationsQuery.isFetching}
        />
      )}
      {data && (
        <>
          {invitationsQuery.isError && (
            <QueryFeedback
              kind="warning"
              message="Nu am putut actualiza invitațiile. Sunt afișate ultimele date încărcate."
              onRetry={() => void invitationsQuery.refetch()}
              isRetrying={invitationsQuery.isFetching}
            />
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <KpiCard label="În așteptare" icon={ICONS.clock} value={counts.pending} durationMs={600} />
            <KpiCard label="Acceptate" icon={ICONS.userCheck} value={counts.accepted} durationMs={700} />
            <KpiCard label="Expirate" icon={ICONS.warning} value={counts.expired} durationMs={800} />
          </div>
          <InvitationsTable invitations={data.data} />
        </>
      )}
    </div>
  )
}
