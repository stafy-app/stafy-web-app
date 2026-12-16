import { useCallback, useMemo, useRef, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import type { TimeEntryOut } from '@stafy/api/generated/endpoints/index.schemas'
import { MonthKpiCards } from '@stafy/components/kpi/MonthKpiCards'
import { MonthlyTrendCard } from '@stafy/components/kpi/MonthlyTrendCard'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'
import { CARD, CARD_SUB, CARD_TITLE } from '@stafy/components/ui/Card'
import { Empty } from '@stafy/components/ui/Empty'
import { ListToolbar } from '@stafy/components/ui/ListToolbar'
import { MonthPicker } from '@stafy/components/ui/MonthPicker'
import { useEmployeeMonthlyHistory } from '@stafy/hooks/useEmployeeMonthlyHistory'
import { useEmployeeSummary } from '@stafy/hooks/useEmployeeSummary'
import { useEmployeeTimeEntries } from '@stafy/hooks/useEmployeeTimeEntries'
import { useMediaQuery } from '@stafy/hooks/useMediaQuery'
import { useProfile } from '@stafy/hooks/useProfile'
import { useTopBar } from '@stafy/hooks/useTopBar'
import { getErrorMessage } from '@stafy/services/apiErrors'
import { fmtH, fmtRon } from '@stafy/utils/format'
import { getAdjacentPeriod, getCurrentPeriod, monthLabel, type Period } from '@stafy/utils/period'
import { trendRows } from '@stafy/utils/monthlyTrend'
import { hoursOf } from '@stafy/utils/timeEntries'
import { HistorySkeleton } from '@stafy/features/personal-workspace/components/HistorySkeleton'
import { EntryDetail } from '@stafy/features/personal-workspace/components/EntryDetail'
import { EntryDialog } from '@stafy/features/personal-workspace/components/EntryDialog'
import { useMonthSwipe } from '@stafy/features/personal-workspace/hooks/useMonthSwipe'
import { EntryList } from '@stafy/features/personal-workspace/components/EntryList'

/** Istoric: pick a month (picker or trend chart), see its figures, filter and open its entries. */
export default function HistoryPage() {
  const { data: profile } = useProfile()
  return profile?.id != null ? <History id={profile.id} /> : null
}

function History({ id }: { id: number }) {
  const navigate = useNavigate()
  const phone = useMediaQuery('(max-width: 767px)')
  const [period, setPeriod] = useState<Period>(getCurrentPeriod)
  const [search, setSearch] = useState('')
  const [activity, setActivity] = useState('')
  const [open, setOpen] = useState<TimeEntryOut | null>(null)
  const [editing, setEditing] = useState<TimeEntryOut | null>(null)
  const max = getCurrentPeriod()
  const changeMonth = (next: Period) => {
    setPeriod(next)
    setSearch('')
    setActivity('')
  }

  const entriesQuery = useEmployeeTimeEntries(id, period.year, period.month, undefined, true, true)
  const summaryQuery = useEmployeeSummary(id, period.year, period.month, true)
  const historyQuery = useEmployeeMonthlyHistory(id, 12)
  const entries = useMemo(() => entriesQuery.data?.data ?? [], [entriesQuery.data])
  const trend = useMemo(() => trendRows(historyQuery.data?.data), [historyQuery.data])

  const action = useMemo(
    () => (phone ? undefined : <MonthPicker value={period} onChange={changeMonth} max={getCurrentPeriod()} align="right" />),
    [phone, period],
  )
  useTopBar({ title: 'Istoric', action })

  const activities = useMemo(() => [...new Map(entries.map((e) => [e.activity.id, e.activity.activity_name]))], [entries])
  const q = search.trim().toLowerCase()
  const shown = entries.filter((e) => (!activity || String(e.activity.id) === activity) && (!q || (e.note ?? '').toLowerCase().includes(q) || e.activity.activity_name.toLowerCase().includes(q)))
  const filtering = activity !== '' || q !== ''

  const root = useRef<HTMLDivElement>(null)
  const atMax = period.year * 12 + period.month >= max.year * 12 + max.month
  const goPrev = useCallback(() => changeMonth(getAdjacentPeriod(period, -1)), [period])
  const goNext = useCallback(() => (atMax ? undefined : changeMonth(getAdjacentPeriod(period, 1))), [period, atMax])
  useMonthSwipe(root, phone, goPrev, atMax ? null : goNext)

  if (entriesQuery.isError && !entriesQuery.data) {
    return <QueryFeedback kind="error" message={getErrorMessage(entriesQuery.error, 'Nu am putut încărca pontajele.')} onRetry={() => void entriesQuery.refetch()} isRetrying={entriesQuery.isFetching} />
  }

  // First load: one skeleton for the whole page, so the cards, chart and list appear together. Later month
  // changes keep the previous figures on screen (dimmed) until the new ones arrive.
  if (!summaryQuery.data || !historyQuery.data || !entriesQuery.data) return <HistorySkeleton />
  const switching = summaryQuery.isPlaceholderData || entriesQuery.isPlaceholderData

  return (
    <div ref={root} className={`fade-soft mx-auto flex max-w-[1200px] flex-col gap-4 transition-opacity ${switching ? 'opacity-60' : ''}`}>
      {phone && <MonthPicker block showCurrent value={period} onChange={changeMonth} max={max} />}

      <MonthKpiCards
        summary={summaryQuery.data}
        entries={entries}
        ratesCount={summaryQuery.data.rate_activities.length}
        year={period.year}
        month={period.month}
        onOpen={(tab) => (tab === 'rates' ? void navigate({ to: '/me/rates' }) : document.getElementById('me-hist-entries')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))}
      />

      {trend.length > 0 && <MonthlyTrendCard rows={trend} selected={period} onSelect={(p) => (p.year * 12 + p.month <= max.year * 12 + max.month ? changeMonth(p) : undefined)} />}

      <section id="me-hist-entries" className={`${CARD} min-w-0 scroll-mt-18 overflow-hidden`}>
        <div className="flex items-baseline gap-2 px-4 py-3.5 md:px-5">
          <h2 className={`m-0 ${CARD_TITLE}`}>Pontaje · {monthLabel(period.year, period.month)}</h2>
          <span className={CARD_SUB}>{entries.length} {entries.length === 1 ? 'pontaj' : 'pontaje'}</span>
        </div>
        {entries.length === 0 ? (
          <Empty text="Nu ai pontaje în luna asta" />
        ) : (
          <>
            <ListToolbar
              search={search}
              onSearch={setSearch}
              placeholder="Caută în note sau activități…"
              filter={
                <select aria-label="Filtrează după activitate" value={activity} onChange={(e) => setActivity(e.target.value)} className="select select-sm h-8 rounded-[10px] border-transparent bg-surface-2 text-[13px] font-medium md:w-[200px]">
                  <option value="">Toate activitățile</option>
                  {activities.map(([aid, name]) => (
                    <option key={aid} value={aid}>
                      {name}
                    </option>
                  ))}
                </select>
              }
              count={`${shown.length} ${shown.length === 1 ? 'pontaj' : 'pontaje'}`}
              onReset={filtering ? () => { setSearch(''); setActivity('') } : undefined}
            />
            {shown.length === 0 ? (
              <Empty compact text="Niciun pontaj nu se potrivește filtrului" />
            ) : (
              <EntryList entries={shown} onOpen={setOpen} onEdit={setEditing} />
            )}
            {filtering && shown.length > 0 && (
              <div className="flex justify-end gap-5 border-t border-line-soft px-5 py-3 text-[13px] tabular-nums text-ink-muted">
                <span>
                  <strong className="text-ink">{fmtH(shown.reduce((t, e) => t + hoursOf(e), 0))}</strong>
                </span>
                <span>
                  <strong className="text-ink">{fmtRon(shown.reduce((t, e) => t + hoursOf(e) * parseFloat(e.rate_applied), 0))}</strong> brut
                </span>
              </div>
            )}
          </>
        )}
      </section>

      <EntryDetail
        entry={open}
        onClose={() => setOpen(null)}
        onEdit={(e) => {
          setOpen(null)
          setEditing(e)
        }}
      />
      <EntryDialog open={editing !== null} entry={editing} onClose={() => setEditing(null)} />
    </div>
  )
}
