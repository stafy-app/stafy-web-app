import { Clock, Wallet } from 'lucide-react'
import { ActivityDonut } from '@stafy/components/dashboard/ActivityDonut'
import { KpiCard } from '@stafy/components/dashboard/KpiCard'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'
import { useTopBar } from '@stafy/hooks/useTopBar'
import { useMyDashboard } from '@stafy/hooks/useMyTime'
import { useProfile } from '@stafy/hooks/useProfile'
import { getErrorMessage } from '@stafy/services/apiErrors'
import { getCurrentPeriod } from '@stafy/utils/period'
import { Link } from '@tanstack/react-router'

const ronFormatter = new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 0 })
const monthYearFormatter = new Intl.DateTimeFormat('ro-RO', { month: 'long', year: 'numeric' })

const formatRon = (value: number) => `${ronFormatter.format(value)} RON`
const formatHours = (value: number) => `${value.toFixed(1)}h`

export default function MyDashboardPage() {
  useTopBar({ title: 'Pontajul meu', subtitle: 'Orele și câștigurile brute luna aceasta' })

  const { year, month } = getCurrentPeriod()
  const dashboardQuery = useMyDashboard()
  const dashboard = dashboardQuery.data
  const { data: profile } = useProfile()

  const donutSegments = Object.entries(dashboard?.activity_gross ?? {}).map(([name]) => ({
    activity_name: name,
    hours: (dashboard?.time_entries ?? [])
      .filter((entry) => entry.activity_name === name)
      .reduce((sum, entry) => sum + entry.activity_hours, 0),
  }))
  const hasRates = (dashboard?.hourly_rates.length ?? 0) > 0

  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-4 sm:gap-5">
      {dashboardQuery.isLoading && (
        <QueryFeedback kind="loading" message="Se încarcă pontajul tău…" />
      )}
      {dashboardQuery.isError && (
        <QueryFeedback
          kind={dashboard ? 'warning' : 'error'}
          message={
            dashboard
              ? 'Nu am putut actualiza pontajul. Sunt afișate ultimele date încărcate.'
              : getErrorMessage(dashboardQuery.error, 'Nu am putut încărca pontajul tău.')
          }
          onRetry={() => void dashboardQuery.refetch()}
          isRetrying={dashboardQuery.isFetching}
        />
      )}
      {dashboard && !hasRates && (
        <div className="animate-fade-slide-in rounded-[var(--radius-lg)] bg-[var(--color-warning)]/10 p-4 shadow-[var(--shadow-sm)] sm:p-5">
          <div className="text-[14px] font-semibold text-[var(--color-ink)]">
            Nu ai niciun tarif configurat încă
          </div>
          <div className="mt-1 text-[13px] text-[var(--color-ink-soft)]">
            {profile?.is_own_company ?? false
              ? 'Ca să pontezi ore, setează-ți întâi tarifele pe activități.'
              : 'Managerul nu ți-a setat încă niciun tarif. Până atunci nu poți ponta ore.'}
          </div>
          {(profile?.is_own_company ?? false) && (
            <Link
              to="/me/rates"
              className="btn btn-primary btn-sm mt-3 min-h-11 sm:min-h-0"
            >
              Setează tarifele
            </Link>
          )}
        </div>
      )}

      {dashboard && (
        <>
          <div
            className="animate-fade-slide-in grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3"
            style={{ animationDelay: '60ms' }}
          >
            <KpiCard
              label="Total ore"
              icon={Clock}
              value={dashboard.total_hours}
              durationMs={700}
              formatValue={formatHours}
            />
            <KpiCard
              label="Total de plată (brut)"
              icon={Wallet}
              value={parseFloat(dashboard.total_gross_salary)}
              durationMs={850}
              formatValue={formatRon}
            />
            <KpiCard
              label="Tarif mediu (brut)"
              icon={Wallet}
              value={parseFloat(dashboard.hourly_average)}
              durationMs={1000}
              formatValue={(v) => `${ronFormatter.format(v)} RON/h`}
            />
          </div>

          <div
            className="animate-fade-slide-in rounded-[var(--radius-lg)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5"
            style={{ animationDelay: '120ms' }}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="text-[16px] font-semibold text-[var(--color-ink)]">Distribuția activităților</div>
              <div className="text-[12px] text-[var(--color-ink-muted)]">
                {monthYearFormatter.format(new Date(year, month - 1, 1))}
              </div>
            </div>
            <ActivityDonut segments={donutSegments} totalHours={dashboard.total_hours} />
          </div>

          {profile && (
            <div className="text-[12px] text-[var(--color-ink-muted)]">
              Pontajele pe numele {profile.first_name} {profile.last_name} apar și în statisticile companiei, ca ale
              oricărui angajat.
            </div>
          )}
        </>
      )}
    </div>
  )
}
