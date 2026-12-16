import { useMemo, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'
import { MonthPicker } from '@stafy/components/ui/MonthPicker'
import { useMediaQuery } from '@stafy/hooks/useMediaQuery'
import { useProfile } from '@stafy/hooks/useProfile'
import { useTopBar } from '@stafy/hooks/useTopBar'
import { greeting } from '@stafy/utils/greeting'
import { ICONS } from '@stafy/lib/icons'
import { showToast } from '@stafy/lib/toast'
import { getErrorMessage } from '@stafy/services/apiErrors'
import { getCurrentPeriod } from '@stafy/utils/period'
import { useInvitations } from '@stafy/features/invitations/hooks/useInvitations'
import { InviteDialog } from '@stafy/features/invitations/components/InviteDialog'
import { useTeamMembers } from '@stafy/features/team/hooks/useTeamMembers'
import { AttentionCard } from '@stafy/features/dashboard/components/AttentionCard'
import { DashboardSkeleton } from '@stafy/features/dashboard/components/DashboardSkeleton'
import { EvolutionCard } from '@stafy/features/dashboard/components/EvolutionCard'
import { HeatmapCard } from '@stafy/features/dashboard/components/HeatmapCard'
import { HoursByDayCard } from '@stafy/features/dashboard/components/HoursByDayCard'
import { KpiStrip } from '@stafy/features/dashboard/components/KpiStrip'
import { TeamCard } from '@stafy/features/dashboard/components/TeamCard'
import { useCompanyBreakdown, useCompanyDashboard, useCompanyEvolution } from '@stafy/features/dashboard/hooks/useDashboard'
import { fillDays } from '@stafy/features/dashboard/utils'
import { HolidayGreeting } from '@stafy/features/seasonal/components/HolidayGreeting'

/** Acasă (company): the month at a glance, with a month selector in the top bar. */
export default function DashboardPage() {
  const navigate = useNavigate()
  const phone = useMediaQuery('(max-width: 767px)')
  const [period, setPeriod] = useState(getCurrentPeriod)
  const [inviteOpen, setInviteOpen] = useState(false)
  const { year, month } = period
  const max = getCurrentPeriod()
  const isCurrent = year === max.year && month === max.month

  const profile = useProfile().data
  const dashboardQuery = useCompanyDashboard(year, month, true)
  const breakdownQuery = useCompanyBreakdown(year, month, true)
  const teamQuery = useTeamMembers(year, month, true, true)
  const invitationsQuery = useInvitations()
  // Same query as the Evoluție card's default range, so the card finds it warm and the page appears in one piece.
  const evolutionQuery = useCompanyEvolution(year, month, 6)

  const action = useMemo(
    () => (
      <div className="flex items-center gap-2">
        {!phone && (
          <div data-tour="month">
            <MonthPicker value={period} onChange={setPeriod} max={getCurrentPeriod()} align="right" />
          </div>
        )}
        <button type="button" onClick={() => setInviteOpen(true)} className="btn btn-primary btn-sm gap-1.5 max-md:btn-square" aria-label="Invită angajat">
          <ICONS.plus className="size-3.5" />
          <span className="max-md:hidden">Invită angajat</span>
        </button>
      </div>
    ),
    [phone, period],
  )
  useTopBar({ title: greeting(profile?.first_name), action })

  const dashboard = dashboardQuery.data
  const breakdown = breakdownQuery.data
  const members = useMemo(() => teamQuery.data?.data ?? [], [teamQuery.data])
  const days = useMemo(() => fillDays(year, month, breakdown?.days ?? []), [year, month, breakdown])
  const byUser = useMemo(() => new Map((breakdown?.members ?? []).map((m) => [m.user_id, m])), [breakdown])
  const clocked = useMemo(() => new Set((breakdown?.members ?? []).filter((m) => m.total_hours > 0).map((m) => m.user_id)), [breakdown])
  const monthLabel = new Date(year, month - 1, 1)
    .toLocaleDateString('ro-RO', { month: 'long', year: 'numeric' })
    .replace(/^./, (c) => c.toUpperCase())

  const failed = [dashboardQuery, breakdownQuery, teamQuery].find((q) => q.isError && !q.data)
  const loading = !failed && (!dashboard || !breakdown || !teamQuery.data || evolutionQuery.isPending || invitationsQuery.isPending)
  const switching = dashboardQuery.isPlaceholderData || breakdownQuery.isPlaceholderData || teamQuery.isPlaceholderData

  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-5">
      <HolidayGreeting area="company" />
      {phone && (
        <div data-tour="month">
          <MonthPicker block showCurrent value={period} onChange={setPeriod} max={max} />
        </div>
      )}

      {failed && (
        <QueryFeedback
          kind="error"
          message={getErrorMessage(failed.error, 'Nu am putut încărca datele.')}
          onRetry={() => void Promise.all([dashboardQuery.refetch(), breakdownQuery.refetch(), teamQuery.refetch()])}
          isRetrying={dashboardQuery.isFetching || breakdownQuery.isFetching || teamQuery.isFetching}
        />
      )}
      {loading && <DashboardSkeleton />}

      {!loading && dashboard && breakdown && teamQuery.data && (
        <div className={`fade-soft flex flex-col gap-5 transition-opacity ${switching ? 'opacity-60' : ''}`}>
          <div className="grid items-stretch gap-3 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <KpiStrip dashboard={dashboard} days={days} members={members} clocked={clocked} year={year} month={month} isCurrent={isCurrent} />
            </div>
            <AttentionCard members={members} invitations={invitationsQuery.data?.data ?? []} />
          </div>
          <div id="co-daily" className="scroll-mt-18">
            <HoursByDayCard days={days} year={year} month={month} isCurrent={isCurrent} />
          </div>
          <div className="grid items-stretch gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <EvolutionCard period={period} onSelect={setPeriod} />
            <HeatmapCard grid={breakdown.heatmap} monthLabel={monthLabel} />
          </div>
          <TeamCard members={members} breakdown={byUser} monthLabel={monthLabel} />
        </div>
      )}

      <InviteDialog
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onSent={(email) =>
          showToast(`Invitație trimisă către ${email}.`, { action: { label: 'Vezi', onClick: () => void navigate({ to: '/invitations' }) } })
        }
      />
    </div>
  )
}
