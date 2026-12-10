import { useMemo, useState } from 'react'
import { useTopBar } from '@stafy/hooks/useTopBar'
import { useProfile } from '@stafy/hooks/useProfile'
import { useMyDashboard, useMyHourlyRates, useCreateTimeEntry } from '@stafy/hooks/useMyTime'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'
import { getErrorMessage as getQueryErrorMessage } from '@stafy/services/apiErrors'
import { calculateWorkedTime, getSubmissionTimeEnd } from '@stafy/utils/workedTime'
import { showToast } from '@stafy/lib/toast'
import { Link } from '@tanstack/react-router'

const ron = new Intl.NumberFormat('ro-RO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const ERROR_MESSAGES_RO: Record<string, string> = {
  not_found: 'Activitatea aleasă nu mai e disponibilă. Alege din nou.',
  entry_already_exists: 'Ai deja un pontaj pe exact acest interval.',
  time_entry_overlap:
    'Ai deja un pontaj care se suprapune cu acest interval. Verifică Istoricul și corectează sau șterge pontajul existent.',
}

interface BackendErrorData {
  code?: string
  detail?: string
  field_errors?: Record<string, string[]>
}

function getTimeEntryMutationErrorMessage(error: unknown): string {
  const response: { data?: BackendErrorData } | undefined =
    typeof error === 'object' && error !== null && 'response' in error
      ? (error.response as { data?: BackendErrorData } | undefined)
      : undefined
  const data = response?.data
  if (data?.code && ERROR_MESSAGES_RO[data.code]) {
    return ERROR_MESSAGES_RO[data.code]
  }
  const fieldErrors = data?.field_errors
  if (fieldErrors) {
    const messages = Object.values(fieldErrors).flat()
    if (messages.length > 0) return messages.join(' ')
  }
  if (data?.detail) return data.detail
  return 'Nu am putut salva pontajul. Încearcă din nou.'
}

function toLocalInputValue(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export default function MyAttendancePage() {
  useTopBar({ title: 'Pontaj', subtitle: 'Adaugă orele lucrate' })

  const ratesQuery = useMyHourlyRates()
  const ratesData = ratesQuery.data
  const rates = useMemo(() => ratesData?.data ?? [], [ratesData])
  const dashboardQuery = useMyDashboard(ratesData?.data.length === 0)
  const dashboard = dashboardQuery.data
  const { data: profileData } = useProfile()
  const isOwnCompany = profileData?.is_own_company ?? false
  const createEntry = useCreateTimeEntry()

  const [activityId, setActivityId] = useState<number | null>(null)
  const [startValue, setStartValue] = useState(() => toLocalInputValue(new Date()))
  const [stopValue, setStopValue] = useState(() => toLocalInputValue(new Date()))

  const start = useMemo(() => new Date(startValue), [startValue])
  const stop = useMemo(() => new Date(stopValue), [stopValue])
  const worked = calculateWorkedTime(start, stop)
  const selectedRate = rates.find((r) => r.activity_id === activityId)
  const estimated = selectedRate ? worked.totalHours * parseFloat(selectedRate.hourly_rate_gross) : 0

  function handleSave() {
    if (!activityId) {
      showToast('Alege o activitate.', { tone: 'warning' })
      return
    }
    const submissionEnd = getSubmissionTimeEnd(start, stop)
    if (submissionEnd.getTime() === start.getTime()) {
      showToast('Ora de start și cea de stop nu pot fi la fel.', { tone: 'warning' })
      return
    }
    createEntry.mutate(
      {
        time_start: start.toISOString(),
        time_end: submissionEnd.toISOString(),
        activity_id: activityId,
      },
      {
        onSuccess: () => {
          setActivityId(null)
          const now = toLocalInputValue(new Date())
          setStartValue(now)
          setStopValue(now)
        },
        onError: (error) => {
          showToast(getTimeEntryMutationErrorMessage(error), { tone: 'danger' })
        },
      },
    )
  }

  if (ratesQuery.isLoading) {
    return (
      <div className="mx-auto flex max-w-[1280px] flex-col gap-5">
        <QueryFeedback kind="loading" message="Se încarcă tarifele…" />
      </div>
    )
  }

  if (ratesQuery.isError && !ratesData) {
    return (
      <div className="mx-auto flex max-w-[1280px] flex-col gap-5">
        <QueryFeedback
          kind="error"
          message={getQueryErrorMessage(ratesQuery.error, 'Nu am putut încărca tarifele.')}
          onRetry={() => void ratesQuery.refetch()}
          isRetrying={ratesQuery.isFetching}
        />
      </div>
    )
  }

  if (ratesData && rates.length === 0) {
    return (
      <div className="mx-auto flex max-w-[1280px] flex-col gap-5">
        {ratesQuery.isError && (
          <QueryFeedback
            kind="warning"
            message="Nu am putut actualiza tarifele. Sunt afișate ultimele date încărcate."
            onRetry={() => void ratesQuery.refetch()}
            isRetrying={ratesQuery.isFetching}
          />
        )}
        {dashboardQuery.isLoading && (
          <QueryFeedback kind="loading" message="Se verifică pontajele din luna aceasta…" />
        )}
        {dashboardQuery.isError && (
          <QueryFeedback
            kind={dashboard ? 'warning' : 'error'}
            message={
              dashboard
                ? 'Nu am putut actualiza pontajele. Sunt afișate ultimele date încărcate.'
                : getQueryErrorMessage(dashboardQuery.error, 'Nu am putut verifica pontajele.')
            }
            onRetry={() => void dashboardQuery.refetch()}
            isRetrying={dashboardQuery.isFetching}
          />
        )}
        <div className="rounded-[var(--radius-lg)] bg-[var(--color-surface)] p-10 text-center shadow-[var(--shadow-sm)]">
          <div className="text-[15px] font-semibold text-[var(--color-ink)]">
            Nu ai niciun tarif configurat
          </div>
          <div className="mx-auto mt-1 max-w-[420px] text-[13px] text-[var(--color-ink-muted)]">
            {isOwnCompany
              ? 'Ca să pontezi ore, setează-ți întâi tarifele pe activități.'
              : 'Managerul nu ți-a setat încă niciun tarif. Până atunci nu poți ponta ore.'}
            {dashboard && dashboard.total_hours === 0 && ' Luna aceasta nu ai încă niciun pontaj.'}
          </div>
          {isOwnCompany && (
            <Link to="/me/rates" className="btn btn-primary btn-sm mt-4">
              Setează tarifele
            </Link>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-4 sm:gap-5">
      {ratesQuery.isError && (
        <QueryFeedback
          kind="warning"
          message="Nu am putut actualiza tarifele. Sunt afișate ultimele date încărcate."
          onRetry={() => void ratesQuery.refetch()}
          isRetrying={ratesQuery.isFetching}
        />
      )}
      <div className="animate-fade-slide-in rounded-[var(--radius-lg)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5">
        <div className="mb-4 text-[16px] font-semibold text-[var(--color-ink)]">Pontaj nou</div>

        <label className="mb-4 block">
          <span className="mb-1.5 block text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--color-ink-muted)]">
            Activitate
          </span>
          <select
            value={activityId ?? ''}
            onChange={(e) => setActivityId(e.target.value === '' ? null : Number(e.target.value))}
            className="select select-bordered min-h-12 w-full text-[16px]"
          >
            <option value="">Alege activitatea…</option>
            {rates.map((rate) => (
              <option key={rate.activity_id} value={rate.activity_id}>
                {rate.activity_name} · {ron.format(parseFloat(rate.hourly_rate_gross))} RON/h
              </option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--color-ink-muted)]">
              Start
            </span>
            <input
              type="datetime-local"
              value={startValue}
              onChange={(e) => setStartValue(e.target.value)}
              className="input input-bordered min-h-12 w-full text-[16px]"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--color-ink-muted)]">
              Stop
            </span>
            <input
              type="datetime-local"
              value={stopValue}
              onChange={(e) => setStopValue(e.target.value)}
              className="input input-bordered min-h-12 w-full text-[16px]"
            />
          </label>
        </div>

        <div className="mt-4 flex flex-col gap-3 rounded-[var(--radius-md)] bg-[var(--color-surface-2)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-[13px] text-[var(--color-ink-soft)]">
            Durată: <span className="font-[var(--font-mono)] font-bold text-[var(--color-ink)]">{worked.formatted}</span>
            {selectedRate && (
              <>
                {' '}· Estimat (brut):{' '}
                <span className="font-[var(--font-mono)] font-bold text-[var(--color-ink)]">
                  {ron.format(estimated)} RON
                </span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={handleSave}
            disabled={createEntry.isPending}
            className="btn btn-primary min-h-12 w-full sm:btn-sm sm:w-auto disabled:opacity-50"
          >
            {createEntry.isPending ? 'Se salvează…' : 'Salvează pontaj'}
          </button>
        </div>
      </div>
    </div>
  )
}
