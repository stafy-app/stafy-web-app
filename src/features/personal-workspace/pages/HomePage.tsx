import { Wallet } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from '@tanstack/react-router'
import { Empty } from '@stafy/components/ui/Empty'
import { Panel } from '@stafy/components/ui/Card'
import { HomeSkeleton } from '@stafy/features/personal-workspace/components/HomeSkeleton'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'
import { useEmployeeRates } from '@stafy/hooks/useEmployeeRates'
import { useEmployeeSummary } from '@stafy/hooks/useEmployeeSummary'
import { useEmployeeTimeEntries } from '@stafy/hooks/useEmployeeTimeEntries'
import { useMediaQuery } from '@stafy/hooks/useMediaQuery'
import { useProfile } from '@stafy/hooks/useProfile'
import { useTopBar } from '@stafy/hooks/useTopBar'
import { getErrorMessage } from '@stafy/services/apiErrors'
import { fmtH } from '@stafy/utils/format'
import { greeting } from '@stafy/utils/greeting'
import { daysInMonth, getAdjacentPeriod, getCurrentPeriod, monthLabel, weekdaysIn } from '@stafy/utils/period'
import { dailyTotals } from '@stafy/utils/timeEntries'
import { BalanceHero } from '@stafy/features/personal-workspace/components/BalanceHero'
import { ByActivityTable } from '@stafy/features/personal-workspace/components/ByActivityTable'
import { HoursByDayBars } from '@stafy/features/personal-workspace/components/HoursByDayBars'
import { RecentEntries } from '@stafy/features/personal-workspace/components/RecentEntries'
import { useOpenEntryDialog } from '@stafy/features/personal-workspace/hooks/useOpenEntryDialog'
import { TimerBar } from '@stafy/features/personal-workspace/components/TimerBar'
import { TodayBanner } from '@stafy/features/personal-workspace/components/TodayBanner'
import { TodayStrip } from '@stafy/features/personal-workspace/components/TodayPill'
import { HolidayGreeting } from '@stafy/features/seasonal/components/HolidayGreeting'

/** Acasă of the personal shell: this month's balance, hours per day and per activity, the latest entries. */
export default function HomePage() {
  const { data: profile } = useProfile()
  useTopBar({ title: greeting(profile?.first_name), subtitle: monthLabel(new Date().getFullYear(), new Date().getMonth() + 1) })
  return profile?.id != null ? <Home id={profile.id} isOwnCompany={profile.is_own_company ?? false} /> : null
}

function Home({ id, isOwnCompany }: { id: number; isOwnCompany: boolean }) {
  const { year, month } = getCurrentPeriod()
  const prev = getAdjacentPeriod({ year, month }, -1)
  const openEntry = useOpenEntryDialog()
  const entriesQuery = useEmployeeTimeEntries(id, year, month)
  const ratesQuery = useEmployeeRates(id, year, month)
  const prevSummary = useEmployeeSummary(id, prev.year, prev.month)
  const entries = useMemo(() => entriesQuery.data?.data ?? [], [entriesQuery.data])
  // The banner needs the newest entry ever; the previous month only matters while this month has none.
  const prevEntries = useEmployeeTimeEntries(id, prev.year, prev.month, undefined, entriesQuery.isSuccess && entries.length === 0)

  const total = daysInMonth(year, month)
  const today = new Date().getDate()
  const derived = useMemo(() => dailyTotals(entries, total), [entries, total])
  const rates = useMemo(() => {
    const map = new Map<number, number>()
    for (const r of ratesQuery.data?.data ?? []) if (r.hourly_rate_gross) map.set(r.activity_id, parseFloat(r.hourly_rate_gross))
    return map
  }, [ratesQuery.data])
  const phone = useMediaQuery('(max-width: 767px)')
  const timerRates = useMemo(
    () => (ratesQuery.data?.data ?? []).filter((r) => r.hourly_rate_gross).map((r) => ({ id: r.activity_id, name: r.activity_name, rate: parseFloat(r.hourly_rate_gross!) })),
    [ratesQuery.data],
  )
  const last = useMemo(
    () => [...entries, ...(prevEntries.data?.data ?? [])].sort((a, b) => b.time_start.localeCompare(a.time_start))[0],
    [entries, prevEntries.data],
  )
  const hasToday = entries.some((e) => new Date(e.time_start).getDate() === today)
  const worked = derived.hoursByDay.filter((h) => h > 0).length
  const noRates = ratesQuery.isSuccess && rates.size === 0

  if (entriesQuery.isError && !entriesQuery.data) {
    return (
      <QueryFeedback kind="error" message={getErrorMessage(entriesQuery.error, 'Nu am putut încărca pontajele.')} onRetry={() => void entriesQuery.refetch()} isRetrying={entriesQuery.isFetching} />
    )
  }
  if (!entriesQuery.data || !ratesQuery.data || prevSummary.isPending) return <HomeSkeleton />

  return (
    <div className="fade-soft mx-auto flex max-w-[1200px] flex-col gap-4">
      <HolidayGreeting area="personal" />
      {noRates && (
        <div role="status" className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl bg-primary-soft py-2.5 pl-4 pr-3">
          <Wallet aria-hidden="true" className="size-4 shrink-0 text-primary-text" />
          <span className="min-w-0 flex-1 basis-60 text-[13px]">
            <strong>{isOwnCompany ? 'Setează-ți tarifele' : 'Nu ai niciun tarif'}</strong>{' '}
            <span className="text-ink-soft">{isOwnCompany ? 'ca să poți ponta ore.' : 'Managerul nu ți-a setat încă unul, deci nu poți ponta.'}</span>
          </span>
          {isOwnCompany && (
            <Link to="/me/rates" className="btn btn-primary btn-xs h-7 rounded-lg">
              Setează tarifele
            </Link>
          )}
        </div>
      )}
      {phone && <TodayStrip />}
      {!noRates && <TimerBar rates={timerRates} entries={entries} compact={phone} defaultActivityId={last?.activity.id} />}
      <TodayBanner last={last} rates={rates} hasToday={hasToday} />

      <BalanceHero
        year={year}
        month={month}
        daily={derived.grossByDay}
        today={today}
        isCurrent
        hours={derived.hours}
        workedDays={worked}
        elapsed={weekdaysIn(year, month, today)}
        rates={[...derived.byActivity.map(([, a]) => a.gross / a.hours)]}
        prev={{ ...prev, gross: prevSummary.data ? parseFloat(prevSummary.data.estimated_gross) : 0 }}
        onHours={() => document.getElementById('me-daily')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
      />

      <div id="me-daily" className="grid scroll-mt-18 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
        <Panel title={`Ore pe zi · ${monthLabel(year, month)}`} sub={`${fmtH(derived.hours)} în ${worked} ${worked === 1 ? 'zi' : 'zile'}`}>
          <HoursByDayBars daily={derived.hoursByDay} year={year} month={month} today={today} />
        </Panel>
        <Panel title="Pe activități" sub={monthLabel(year, month)} flush>
          <ByActivityTable rows={derived.byActivity} />
        </Panel>
      </div>

      <Panel
        title="Ultimele pontaje"
        flush
        action={entries.length > 0 && <Link to="/me/history" className="text-[13px] font-semibold text-primary-text hover:underline">Tot istoricul</Link>}
      >
        {entries.length ? (
          <RecentEntries entries={entries} />
        ) : (
          <Empty
            text="Niciun pontaj luna aceasta"
            sub={rates.size ? 'Adaugă primul pontaj ca să apară aici.' : 'După ce îți setezi tarifele, pontajele apar aici.'}
            action={rates.size > 0 && <button type="button" className="btn btn-primary btn-sm" onClick={openEntry}>Pontaj nou</button>}
          />
        )}
      </Panel>
    </div>
  )
}
