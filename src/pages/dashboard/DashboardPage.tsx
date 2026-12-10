import { useState } from 'react'
import { Clock, Mail, Users, Wallet } from 'lucide-react'
import { ActivityDonut } from '@stafy/components/dashboard/ActivityDonut'
import { KpiCard } from '@stafy/components/dashboard/KpiCard'
import { PeriodBar } from '@stafy/components/dashboard/PeriodBar'
import { TopEmployeesTable } from '@stafy/components/dashboard/TopEmployeesTable'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'
import { useTopBar } from '@stafy/hooks/useTopBar'
import { useCompanyDashboard } from '@stafy/hooks/useCompanyDashboard'
import { useTeam } from '@stafy/hooks/useTeam'
import { getErrorMessage } from '@stafy/services/apiErrors'
import { getAdjacentPeriod, getCurrentPeriod } from '@stafy/utils/period'

const ronFormatter = new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 0 })
const monthYearFormatter = new Intl.DateTimeFormat('ro-RO', { month: 'long', year: 'numeric' })

const formatRon = (value: number) => `${ronFormatter.format(value)} RON`
const formatHours = (value: number) => `${value.toFixed(1)}h`
const formatCount = (value: number) => Math.round(value).toString()

export default function DashboardPage() {
  useTopBar({ title: 'Acasă', subtitle: 'Cum stă echipa luna aceasta · sume brute' })

  const [period, setPeriod] = useState(getCurrentPeriod)
  const current = getCurrentPeriod()
  const isCurrentMonth = period.year === current.year && period.month === current.month

  const dashboardQuery = useCompanyDashboard(period.year, period.month)
  const teamQuery = useTeam()
  const dashboard = dashboardQuery.data
  const teamCount = teamQuery.data?.data.filter((u) => u.role === 'employee').length ?? null

  function goToPrevMonth() {
    setPeriod((p) => getAdjacentPeriod(p, -1))
  }

  function goToNextMonth() {
    setPeriod((p) => getAdjacentPeriod(p, 1))
  }

  function jumpToCurrent() {
    setPeriod(getCurrentPeriod())
  }

  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-5">
      <div className="animate-fade-slide-in" style={{ animationDelay: '0ms' }}>
        <PeriodBar
          year={period.year}
          month={period.month}
          isCurrentMonth={isCurrentMonth}
          onPrev={goToPrevMonth}
          onNext={goToNextMonth}
          onJumpToCurrent={jumpToCurrent}
        />
      </div>

      {dashboardQuery.isLoading && (
        <QueryFeedback kind="loading" message="Se încarcă datele dashboardului…" />
      )}
      {dashboardQuery.isError && (
        <QueryFeedback
          kind={dashboard ? 'warning' : 'error'}
          message={
            dashboard
              ? 'Nu am putut actualiza datele. Sunt afișate ultimele date încărcate.'
              : getErrorMessage(dashboardQuery.error, 'Nu am putut încărca datele dashboardului.')
          }
          onRetry={() => void dashboardQuery.refetch()}
          isRetrying={dashboardQuery.isFetching}
        />
      )}
      {dashboard && (
        <>
          <div
            className="animate-fade-slide-in grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
            style={{ animationDelay: '60ms' }}
          >
            <KpiCard
              label="Angajați activi"
              icon={Users}
              value={dashboard.active_employee_count}
              durationMs={700}
              formatValue={formatCount}
            />
            <KpiCard
              label="Total ore"
              icon={Clock}
              value={dashboard.total_hours}
              durationMs={850}
              formatValue={formatHours}
            />
            <KpiCard
              label="Total de plată (brut)"
              icon={Wallet}
              value={parseFloat(dashboard.total_gross_salary)}
              durationMs={1000}
              formatValue={formatRon}
            />
            <KpiCard
              label="Invitații"
              icon={Mail}
              value={dashboard.invitation_count}
              durationMs={1100}
              formatValue={formatCount}
            />
          </div>

          <div
            className="animate-fade-slide-in rounded-[var(--radius-lg)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]"
            style={{ animationDelay: '120ms' }}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="text-[16px] font-semibold text-[var(--color-ink)]">Distribuția activităților</div>
              <div className="text-[12px] text-[var(--color-ink-muted)]">
                {monthYearFormatter.format(new Date(period.year, period.month - 1, 1))}
              </div>
            </div>
            <ActivityDonut segments={dashboard.activity_distribution} totalHours={dashboard.total_hours} />
          </div>

          {teamQuery.isLoading && (
            <QueryFeedback kind="loading" message="Se încarcă numărul angajaților…" />
          )}
          {teamQuery.isError && (
            <QueryFeedback
              kind={teamQuery.data ? 'warning' : 'error'}
              message={
                teamQuery.data
                  ? 'Nu am putut actualiza echipa. Este afișat ultimul număr încărcat.'
                  : getErrorMessage(teamQuery.error, 'Nu am putut încărca numărul angajaților.')
              }
              onRetry={() => void teamQuery.refetch()}
              isRetrying={teamQuery.isFetching}
            />
          )}
          <div className="animate-fade-slide-in" style={{ animationDelay: '180ms' }}>
            <TopEmployeesTable employees={dashboard.top_employees} totalEmployeeCount={teamCount} />
          </div>
        </>
      )}
    </div>
  )
}
