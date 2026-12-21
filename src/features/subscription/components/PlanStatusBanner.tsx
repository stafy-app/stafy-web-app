import { useMySubscription } from '@stafy/features/subscription/hooks/useSubscription'
import { formatPlanDate } from '@stafy/features/subscription/planLabels'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'
import { getErrorMessage } from '@stafy/services/apiErrors'

/**
 * Persistent plan warning under the topbar for owners/managers (the query is disabled for anyone
 * else, so employees and admins never see it). Read-only wins over "expiring soon".
 */
export function PlanStatusBanner() {
  const subscriptionQuery = useMySubscription()
  const subscription = subscriptionQuery.data

  if (subscriptionQuery.isError && !subscription) {
    return (
      <QueryFeedback
        kind="warning"
        message={getErrorMessage(subscriptionQuery.error, 'Nu am putut verifica starea abonamentului.')}
        onRetry={() => void subscriptionQuery.refetch()}
        isRetrying={subscriptionQuery.isFetching}
      />
    )
  }
  if (!subscription) return null

  if (subscriptionQuery.isError) {
    return (
      <>
        <QueryFeedback
          kind="warning"
          message="Nu am putut actualiza starea abonamentului. Sunt afișate ultimele date încărcate."
          onRetry={() => void subscriptionQuery.refetch()}
          isRetrying={subscriptionQuery.isFetching}
        />
        {renderPlanWarning(subscription)}
      </>
    )
  }

  return renderPlanWarning(subscription)
}

function renderPlanWarning(subscription: NonNullable<ReturnType<typeof useMySubscription>['data']>) {
  if (subscription.restriction === 'read_only') {
    return (
      <div role="alert" className="alert alert-error rounded-none text-sm">
        Compania este în modul doar citire, setat de echipa Stafy. Echipa poate ponta în continuare, dar alte
        modificări nu se pot face până ne contactezi.
      </div>
    )
  }

  if (subscription.plan_status === 'read_only') {
    return (
      <div role="alert" className="alert alert-error rounded-none text-sm">
        Planul companiei a expirat. Echipa poate ponta în continuare, dar alte modificări nu se mai pot face. Scrie-ne și îți prelungim accesul gratuit.
      </div>
    )
  }

  if (subscription.expiring_soon && subscription.plan_expires_at) {
    return (
      <div role="alert" className="alert alert-warning rounded-none text-sm">
        Planul companiei expiră pe {formatPlanDate(subscription.plan_expires_at)}. Scrie-ne dacă vrei să îl prelungim, gratuit.
      </div>
    )
  }

  return null
}
