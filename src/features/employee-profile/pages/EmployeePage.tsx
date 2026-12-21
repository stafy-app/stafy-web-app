import { useMemo, useState } from 'react'
import { useNavigate, useParams } from '@tanstack/react-router'
import { Avatar } from '@stafy/components/ui/Avatar'
import { MonthPicker } from '@stafy/components/ui/MonthPicker'
import { SoftTag } from '@stafy/components/ui/SoftTag'
import { StatusDot } from '@stafy/components/ui/StatusDot'
import { Tabs } from '@stafy/components/ui/Tabs'
import { ListSkeleton } from '@stafy/components/ui/Skeleton'
import { EmployeeSkeleton } from '@stafy/features/employee-profile/components/EmployeeSkeleton'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'
import { useMediaQuery } from '@stafy/hooks/useMediaQuery'
import { useTopBar } from '@stafy/hooks/useTopBar'
import { useProfile } from '@stafy/hooks/useProfile'
import { useEmployeeSummary } from '@stafy/features/time-tracking/hooks/useEmployeeSummary'
import { useEmployeeTimeEntries } from '@stafy/features/time-tracking/hooks/useEmployeeTimeEntries'
import { useEmployeeRates } from '@stafy/features/time-tracking/hooks/useEmployeeRates'
import { useReactivateEmployee, useRemoveFromCompany, useSuspendEmployee } from '@stafy/features/employee-profile/hooks/useEmployeeActions'
import { getErrorMessage } from '@stafy/services/apiErrors'
import { exportEmployeeTimeEntriesCsv } from '@stafy/features/employee-profile/exportEmployeeTimeEntriesCsv'
import { getCurrentPeriod, type Period } from '@stafy/utils/period'
import { EmployeeMenu } from '@stafy/features/employee-profile/components/EmployeeMenu'
import { EntriesTab } from '@stafy/features/employee-profile/components/EntriesTab'
import { HistoryTab } from '@stafy/features/employee-profile/components/HistoryTab'
import { MonthKpiCards } from '@stafy/features/time-tracking/components/MonthKpiCards'
import { RatesTab } from '@stafy/features/employee-profile/components/RatesTab'
import { getFullName } from '@stafy/utils/initials'

type TabKey = 'entries' | 'rates' | 'history'

const joined = new Intl.DateTimeFormat('ro-RO', { day: '2-digit', month: '2-digit', year: 'numeric' })

/** One employee: identity, the month's four figures, then Pontaje / Tarife / Istoric. */
export default function EmployeePage() {
  const { employeeId } = useParams({ from: '/_app/team/$employeeId' })
  const id = Number(employeeId)
  const navigate = useNavigate()
  const phone = useMediaQuery('(max-width: 767px)')
  const [period, setPeriod] = useState<Period>(getCurrentPeriod)
  const [tab, setTab] = useState<TabKey>('entries')

  const summaryQuery = useEmployeeSummary(id, period.year, period.month, true)
  const entriesQuery = useEmployeeTimeEntries(id, period.year, period.month, undefined, true, true)
  const ratesQuery = useEmployeeRates(id, period.year, period.month, true, true)
  const { data: profile } = useProfile()
  const suspend = useSuspendEmployee(id)
  const reactivate = useReactivateEmployee(id)
  const remove = useRemoveFromCompany(id)

  const summary = summaryQuery.data
  const entries = useMemo(() => entriesQuery.data?.data ?? [], [entriesQuery.data])
  const rates = useMemo(() => ratesQuery.data?.data ?? [], [ratesQuery.data])
  const user = summary?.user
  const name = user ? getFullName(user) : 'Angajat'
  const isSelf = profile?.id === id
  const isManager = user?.role === 'manager' || user?.role === 'owner'
  const max = getCurrentPeriod()

  const menu = useMemo(
    () => (
      <EmployeeMenu
        isActive={user?.is_active !== false}
        canSuspend={!isSelf && !isManager}
        canRemove={!isSelf && (profile?.is_own_company ?? false)}
        exportDisabled={!entriesQuery.data}
        busy={suspend.isPending || reactivate.isPending || remove.isPending}
        onRates={() => setTab('rates')}
        onExport={() => exportEmployeeTimeEntriesCsv(entries, name, period.year, period.month)}
        onSuspend={() => suspend.mutate()}
        onReactivate={() => reactivate.mutate()}
        onRemove={() => remove.mutate(undefined, { onSuccess: () => void navigate({ to: '/team' }) })}
      />
    ),
    // The mutation objects change every render; only their pending flags matter here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user?.is_active, isSelf, isManager, profile?.is_own_company, entriesQuery.data, entries, name, period, suspend.isPending, reactivate.isPending, remove.isPending],
  )
  const action = useMemo(
    () => (
      <div className="flex items-center gap-2">
        {!phone && <MonthPicker value={period} onChange={setPeriod} max={max} align="right" />}
        {menu}
      </div>
    ),
    // `max` is a fresh object each render but never changes within a month.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [phone, period, menu],
  )
  useTopBar({ title: name, crumbHeading: true, breadcrumb: [{ label: 'Echipă', to: '/team' }, { label: name }], action })

  // One skeleton until the figures, entries and rates are all here; month changes keep the old ones, dimmed.
  const switching = summaryQuery.isPlaceholderData || entriesQuery.isPlaceholderData || ratesQuery.isPlaceholderData
  if (!summary || !user || (!summaryQuery.isError && (!entriesQuery.data || !ratesQuery.data))) {
    if (!summaryQuery.isError) return <EmployeeSkeleton />
    return (
      <QueryFeedback
        kind="error"
        message={getErrorMessage(summaryQuery.error, 'Nu am putut încărca angajatul.')}
        onRetry={() => void summaryQuery.refetch()}
        isRetrying={summaryQuery.isFetching}
      />
    )
  }

  const noRates = ratesQuery.isSuccess && summary.rate_activities.length === 0
  const ratesSet = rates.filter((r) => r.hourly_rate_gross).length

  return (
    <div className={`fade-soft mx-auto flex max-w-[1200px] flex-col gap-4 transition-opacity ${switching ? 'opacity-60' : ''}`}>
      {phone && <MonthPicker block showCurrent value={period} onChange={setPeriod} max={max} />}

      <div className="flex items-center gap-3">
        <Avatar firstName={user.first_name} lastName={user.last_name} size={44} />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="m-0 text-lg font-bold tracking-[-0.015em] text-ink">{name}</h2>
            {isManager && <SoftTag tone="primary">{user.role === 'owner' ? 'Owner' : 'Manager'}</SoftTag>}
            {user.is_active === false && <StatusDot tone="neutral">Suspendat</StatusDot>}
          </div>
          <div className="truncate text-[13px] text-ink-muted">
            {user.email} · în firmă din {joined.format(new Date(summary.joined_at))}
          </div>
        </div>
      </div>

      {noRates && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-warning/12 px-4 py-3 text-[13px] text-warning-text">
          <span>
            <strong>{user.first_name ?? 'Angajatul'} nu are tarife</strong>{' '}
            <span className="text-ink-soft">și nu poate ponta până nu îi setezi cel puțin unul.</span>
          </span>
          <button type="button" className="btn btn-sm" onClick={() => setTab('rates')}>
            Setează tarif
          </button>
        </div>
      )}

      <MonthKpiCards summary={summary} entries={entries} ratesCount={ratesSet} year={period.year} month={period.month} onOpen={setTab} />

      <Tabs<TabKey>
        label="Angajat"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'entries', label: 'Pontaje', count: entriesQuery.data ? entries.length : undefined },
          { value: 'rates', label: 'Tarife', count: ratesQuery.data ? ratesSet : undefined },
          { value: 'history', label: 'Istoric' },
        ]}
      />

      {tab === 'entries' &&
        (entriesQuery.isError && !entriesQuery.data ? (
          <QueryFeedback kind="error" message={getErrorMessage(entriesQuery.error, 'Nu am putut încărca pontajele.')} onRetry={() => void entriesQuery.refetch()} isRetrying={entriesQuery.isFetching} />
        ) : entriesQuery.data ? (
          <EntriesTab entries={entries} year={period.year} month={period.month} firstName={user?.first_name} />
        ) : (
          <ListSkeleton label="Se încarcă pontajele…" />
        ))}
      {tab === 'rates' &&
        (ratesQuery.isError && !ratesQuery.data ? (
          <QueryFeedback kind="error" message={getErrorMessage(ratesQuery.error, 'Nu am putut încărca tarifele.')} onRetry={() => void ratesQuery.refetch()} isRetrying={ratesQuery.isFetching} />
        ) : ratesQuery.data ? (
          <RatesTab employeeId={id} rates={rates} isSelf={isSelf} />
        ) : (
          <ListSkeleton label="Se încarcă tarifele…" rows={3} />
        ))}
      {tab === 'history' && (
        <HistoryTab
          employeeId={id}
          onOpenMonth={(next) => {
            setPeriod(next)
            setTab('entries')
          }}
        />
      )}
    </div>
  )
}
