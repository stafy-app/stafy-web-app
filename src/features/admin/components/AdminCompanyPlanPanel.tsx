import { useState, type FormEvent } from 'react'
import { useAdminCompanySubscription, useAdminSetSubscription, useAdminSubscriptionEvents } from '@stafy/features/admin/hooks/useAdmin'
import {
  AdminSubscriptionChangeInPlanType,
  type AdminSubscriptionChangeIn,
} from '@stafy/api/generated/endpoints/index.schemas'
import { ADMIN_CONTROL, AdminField } from '@stafy/features/admin/components/ui/AdminField'
import { AdminSheet, AdminSheetSection } from '@stafy/features/admin/components/ui/AdminSheet'
import { AdminEmptyRow, AdminTable } from '@stafy/features/admin/components/ui/AdminTable'
import { EVENT_LABELS, STATUS_LABELS, formatPlanDate, planLabel } from '@stafy/features/subscription/planLabels'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'
import { getErrorMessage } from '@stafy/services/apiErrors'

type PlanChoice = AdminSubscriptionChangeIn['plan_type']

const PLAN_CHOICES: PlanChoice[] = Object.values(AdminSubscriptionChangeInPlanType)

const dateTimeFormatter = new Intl.DateTimeFormat('ro-RO', {
  dateStyle: 'short',
  timeStyle: 'short',
})

export function AdminCompanyPlanPanel({ companyId }: { companyId: number }) {
  const subscriptionQuery = useAdminCompanySubscription(companyId)
  const eventsQuery = useAdminSubscriptionEvents(companyId)
  const { data: subscription } = subscriptionQuery
  const { data: events } = eventsQuery
  const setSubscription = useAdminSetSubscription(companyId)

  const [planType, setPlanType] = useState<PlanChoice>('small')
  const [expiryDate, setExpiryDate] = useState('')
  const [note, setNote] = useState('')

  const isPilot = planType === 'pilot'

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSubscription.mutate(
      {
        plan_type: planType,
        // End of the chosen day, local time — the backend needs an instant in the future.
        expires_at: isPilot && expiryDate ? new Date(`${expiryDate}T23:59:59`).toISOString() : null,
        note: note.trim() || null,
      },
      {
        onSuccess: () => {
          setNote('')
          setExpiryDate('')
        },
      },
    )
  }

  const current = subscription
    ? `${planLabel(subscription.plan_type)} · ${STATUS_LABELS[subscription.plan_status]} · ${subscription.seats_limit === 0 ? 'fără locuri pentru membri' : `${subscription.seats_used} / ${subscription.seats_limit ?? 'nelimitat'} locuri`}${subscription.plan_expires_at ? ` · expiră ${formatPlanDate(subscription.plan_expires_at)}` : ''}`
    : undefined

  return (
    <>
      <AdminSheet>
        <AdminSheetSection title="Planul acum" caption={current}>
          {subscriptionQuery.isLoading && <QueryFeedback kind="loading" message="Se încarcă planul companiei…" />}
          {subscriptionQuery.isError && (
            <QueryFeedback
              kind={subscription ? 'warning' : 'error'}
              message={subscription
                ? 'Nu am putut actualiza planul. Sunt afișate ultimele date încărcate.'
                : getErrorMessage(subscriptionQuery.error, 'Nu am putut încărca planul companiei.')}
              onRetry={() => void subscriptionQuery.refetch()}
              isRetrying={subscriptionQuery.isFetching}
            />
          )}
          {/* One field per row on phones, a single wrapping row from sm up. */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
            <AdminField label="Alege planul">
              <select
                className={`select max-sm:w-full ${ADMIN_CONTROL}`}
                value={planType}
                onChange={(event) => setPlanType(event.target.value as PlanChoice)}
              >
                {PLAN_CHOICES.map((plan) => (
                  <option key={plan} value={plan}>
                    {planLabel(plan)}
                  </option>
                ))}
              </select>
            </AdminField>
            {isPilot && (
              <AdminField label="Expiră pe">
                <input
                  type="date"
                  className={`input max-sm:w-full ${ADMIN_CONTROL}`}
                  required
                  value={expiryDate}
                  onChange={(event) => setExpiryDate(event.target.value)}
                />
              </AdminField>
            )}
            <AdminField label="Notă (opțional)" className="sm:min-w-[220px] sm:flex-1">
              <input
                type="text"
                className={`input w-full ${ADMIN_CONTROL}`}
                maxLength={1000}
                value={note}
                onChange={(event) => setNote(event.target.value)}
              />
            </AdminField>
            <button type="submit" className="btn btn-primary" disabled={setSubscription.isPending || !subscription}>
              Aplică planul
            </button>
          </form>
        </AdminSheetSection>

        <AdminSheetSection title="Istoric" flush>
          {eventsQuery.isLoading && <QueryFeedback kind="loading" message="Se încarcă istoricul planului…" />}
          {eventsQuery.isError && (
            <QueryFeedback
              kind={events ? 'warning' : 'error'}
              message={events
                ? 'Nu am putut actualiza istoricul. Sunt afișate ultimele date încărcate.'
                : getErrorMessage(eventsQuery.error, 'Nu am putut încărca istoricul planului.')}
              onRetry={() => void eventsQuery.refetch()}
              isRetrying={eventsQuery.isFetching}
            />
          )}
          {events && (
            <AdminTable>
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Eveniment</th>
                  <th>Plan</th>
                  <th className="num max-sm:hidden">Locuri</th>
                  <th className="max-sm:hidden">Expiră</th>
                  <th className="max-sm:hidden">Modificat de</th>
                  <th>Notă</th>
                </tr>
              </thead>
              <tbody>
                {events.data.length === 0 && (
                  <AdminEmptyRow colSpan={7}>Nu există evenimente pentru planul acestei companii.</AdminEmptyRow>
                )}
                {events.data.map((event) => (
                  <tr key={event.id}>
                    <td className="whitespace-nowrap tabular-nums">
                      {dateTimeFormatter.format(new Date(event.created_at))}
                    </td>
                    <td>{EVENT_LABELS[event.event_type] ?? event.event_type}</td>
                    <td>{planLabel(event.plan_type)}</td>
                    <td className="num max-sm:hidden">{event.seats_limit ?? '∞'}</td>
                    <td className="tabular-nums max-sm:hidden">
                      {event.expires_at ? formatPlanDate(event.expires_at) : '—'}
                    </td>
                    <td className="max-sm:hidden">{event.actor}</td>
                    <td>{event.note ?? ''}</td>
                  </tr>
                ))}
              </tbody>
            </AdminTable>
          )}
        </AdminSheetSection>
      </AdminSheet>
    </>
  )
}
