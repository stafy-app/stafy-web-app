import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { AdminSheet, AdminSheetSection } from '@stafy/features/admin/components/ui/AdminSheet'
import { AdminPageHeader } from '@stafy/features/admin/components/ui/AdminPageHeader'
import { AdminSegmented } from '@stafy/features/admin/components/ui/AdminSegmented'
import { AdminStatStrip } from '@stafy/features/admin/components/ui/AdminStatStrip'
import {
  useAdminActivity,
  useAdminCompaniesSummary,
  useAdminEngagement,
  useAdminGrowth,
  useAdminInvitationFunnel,
  useAdminUsage,
} from '@stafy/features/admin/hooks/useAdmin'
import { planLabel } from '@stafy/features/subscription/planLabels'
import {
  GetAdminActivityPeriod,
  GetAdminGrowthPeriod,
  type AdminInvitationFunnelOut,
} from '@stafy/api/generated/endpoints/index.schemas'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'
import { getErrorMessage } from '@stafy/services/apiErrors'
import { fmtH } from '@stafy/utils/format'

const dateFormatter = new Intl.DateTimeFormat('ro-RO', { day: '2-digit', month: 'short' })
const monthFormatter = new Intl.DateTimeFormat('ro-RO', { month: 'short', year: '2-digit' })
const WEEKDAYS = ['Lu', 'Ma', 'Mi', 'Jo', 'Vi', 'Sâ', 'Du']

const FUNNEL_LABELS: Record<keyof AdminInvitationFunnelOut, string> = {
  pending: 'În așteptare',
  accepted: 'Acceptate',
  rejected: 'Refuzate',
  expired: 'Expirate',
  cancelled: 'Anulate',
}

interface AxisTooltipProps {
  format?: Intl.DateTimeFormat
  active?: boolean
  payload?: { name: string; value: number; color: string }[]
  label?: string
}

function ChartTooltip({ active, payload, label, format = dateFormatter }: AxisTooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--color-line)] bg-[var(--color-surface)] px-3 py-2 shadow-[var(--shadow-md)]">
      <div className="text-[12px] text-[var(--color-ink-muted)]">{label && format.format(new Date(label))}</div>
      {payload.map((entry) => (
        <div key={entry.name} className="text-[13px] font-semibold" style={{ color: entry.color }}>
          {entry.name}: {entry.name === 'Ore' ? fmtH(Number(entry.value)) : entry.value}
        </div>
      ))}
    </div>
  )
}

const PLAN_COLORS: Record<string, string> = {
  trial: 'var(--color-ink-muted)',
  pilot: 'var(--color-info)',
  solo: 'var(--color-success)',
  small: 'var(--color-warning)',
  standard: 'var(--color-primary)',
  large: 'var(--color-night)',
}

/** Companies per plan as one stacked bar with a legend, instead of a six-row list. */
function PlanBar({ plans }: { plans: { plan_type: string; count: number }[] }) {
  const total = plans.reduce((sum, entry) => sum + entry.count, 0)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex h-3 overflow-hidden rounded-full bg-[var(--color-surface-2)]">
        {plans
          .filter((entry) => entry.count > 0)
          .map((entry) => (
            <div
              key={entry.plan_type}
              title={`${planLabel(entry.plan_type)}: ${entry.count}`}
              className="h-full transition-[width] duration-500"
              style={{ width: `${(entry.count / total) * 100}%`, background: PLAN_COLORS[entry.plan_type] }}
            />
          ))}
      </div>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-[13px] sm:grid-cols-3 lg:grid-cols-6">
        {plans.map((entry) => (
          <li key={entry.plan_type} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ background: PLAN_COLORS[entry.plan_type] }}
              aria-hidden
            />
            <span className="text-[var(--color-ink-soft)]">{planLabel(entry.plan_type)}</span>
            <span
              className={`ml-auto font-semibold tabular-nums ${entry.count === 0 ? 'text-[var(--color-ink-muted)]' : 'text-[var(--color-ink)]'}`}
            >
              {entry.count}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Hint({ children }: { children: string }) {
  return <p className="py-8 text-center text-[13px] text-[var(--color-ink-muted)]">{children}</p>
}

/** Platform-wide weekday x hour grid: one cell per hour, opacity by how many entries started then. */
function UsageHeatmap({ grid }: { grid: number[][] }) {
  const max = Math.max(1, ...grid.flat())
  return (
    <div className="overflow-x-auto">
      <div className="grid min-w-[480px] grid-cols-[24px_repeat(24,minmax(0,1fr))] gap-[3px] text-[11px] text-[var(--color-ink-soft)]">
        <span />
        {Array.from({ length: 24 }, (_, hour) => (
          <span key={hour} className="text-center tabular-nums">{hour % 6 === 0 ? hour : ''}</span>
        ))}
        {grid.map((row, day) => (
          <div key={WEEKDAYS[day]} className="contents">
            <span className="flex items-center">{WEEKDAYS[day]}</span>
            {row.map((count, hour) => (
              <span
                key={hour}
                title={`${WEEKDAYS[day]} ${hour}:00 — ${count} pontaje`}
                className="h-4 rounded-[3px] bg-[var(--color-primary)]"
                style={{ opacity: count === 0 ? 0.06 : 0.2 + 0.8 * (count / max) }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

function UsageFigure({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div>
      <div className="text-[13px] text-[var(--color-ink-soft)]">{label}</div>
      <div className="text-[22px] font-semibold leading-tight tabular-nums text-[var(--color-ink)]">{value}</div>
      <div className="text-[12px] text-[var(--color-ink-soft)]">{hint}</div>
    </div>
  )
}

const pct = (share: number) => `${Math.round(share * 100)}%`

export function AdminSection() {
  const navigate = useNavigate()
  const [growthPeriod, setGrowthPeriod] = useState<GetAdminGrowthPeriod>(GetAdminGrowthPeriod.week)
  const [activityPeriod, setActivityPeriod] = useState<GetAdminActivityPeriod>(GetAdminActivityPeriod.day)

  const engagementQuery = useAdminEngagement()
  const usageQuery = useAdminUsage()
  const companiesQuery = useAdminCompaniesSummary()
  const growthQuery = useAdminGrowth({ period: growthPeriod })
  const funnelQuery = useAdminInvitationFunnel()
  const activityQuery = useAdminActivity({ period: activityPeriod })
  const { data: engagement } = engagementQuery
  const { data: usage } = usageQuery
  const { data: companies } = companiesQuery
  const { data: growth } = growthQuery
  const { data: funnel } = funnelQuery
  const { data: activity } = activityQuery

  const growthData = (growth?.data ?? []).map((point) => ({ ...point, label: point.period_start }))
  const activityData = (activity?.data ?? []).map((point) => ({ ...point, label: point.period_start }))
  const activityFormat = activityPeriod === GetAdminActivityPeriod.month ? monthFormatter : dateFormatter
  const funnelEntries = funnel
    ? (Object.entries(FUNNEL_LABELS) as [keyof AdminInvitationFunnelOut, string][]).map(([key, label]) => ({
        key,
        label,
        count: funnel[key],
      }))
    : []
  const funnelMax = Math.max(1, ...funnelEntries.map((entry) => entry.count))

  return (
    <>
      <AdminPageHeader title="Privire generală" subtitle="Cât se folosește aplicația, pe toate companiile." />

      {!engagement && engagementQuery.isLoading && (
        <QueryFeedback kind="loading" message="Se încarcă indicatorii platformei…" />
      )}
      {engagementQuery.isError && (
        <QueryFeedback
          kind={engagement ? 'warning' : 'error'}
          message={engagement
            ? 'Nu am putut actualiza indicatorii. Sunt afișate ultimele date încărcate.'
            : getErrorMessage(engagementQuery.error, 'Nu am putut încărca indicatorii platformei.')}
          onRetry={() => void engagementQuery.refetch()}
          isRetrying={engagementQuery.isFetching}
        />
      )}
      {engagement && companies && <AdminStatStrip
        items={[
          {
            label: 'Useri activi',
            value: engagement.active_users,
            hint: `din ${engagement.total_users}, în ultimele ${engagement.window_days} zile`,
          },
          { label: 'Au pontat', value: engagement.clocking_users, hint: 'Cel puțin un pontaj sau timer' },
          { label: 'Doar acțiuni de manager', value: engagement.manager_only_users, hint: 'Activi fără pontaje' },
          { label: 'Inactivi', value: engagement.inactive_users, hint: 'Niciun semnal în perioadă' },
          {
            label: 'Necesită atenție',
            value: companies.needs_attention,
            hint: 'Companii: expiră, la limită, fără pontaje',
            tone: 'warning',
            onOpen: () => void navigate({ to: '/admin/companies', search: { attention: 1 } }),
          },
        ]}
      />}

      <AdminSheet>
        <AdminSheetSection
          title="Pontaje"
          caption="Pontaje și useri distincți care au pontat."
          action={
            <AdminSegmented
              label="Perioada pontajelor"
              value={activityPeriod}
              onChange={setActivityPeriod}
              options={[
                { value: GetAdminActivityPeriod.day, label: 'Zilnic' },
                { value: GetAdminActivityPeriod.week, label: 'Săptămânal' },
                { value: GetAdminActivityPeriod.month, label: 'Lunar' },
              ]}
            />
          }
        >
          {activityQuery.isLoading && <QueryFeedback kind="loading" message="Se încarcă pontajele…" />}
          {activityQuery.isError && (
            <QueryFeedback
              kind={activity ? 'warning' : 'error'}
              message={activity
                ? 'Nu am putut actualiza pontajele. Sunt afișate ultimele date încărcate.'
                : getErrorMessage(activityQuery.error, 'Nu am putut încărca pontajele.')}
              onRetry={() => void activityQuery.refetch()}
              isRetrying={activityQuery.isFetching}
            />
          )}
          {activity && (activityData.length > 0 ? <ResponsiveContainer width="100%" height={240}>
            <ComposedChart data={activityData} margin={{ top: 12 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-line-soft)" vertical={false} />
              <XAxis
                dataKey="label"
                tickFormatter={(value: string) => activityFormat.format(new Date(value))}
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis allowDecimals={false} fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip content={<ChartTooltip format={activityFormat} />} />
              <Legend verticalAlign="top" align="left" iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 13, paddingBottom: 8 }} />
              <Bar dataKey="time_entries_count" name="Pontaje" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
              <Line type="monotone" dataKey="active_users" name="Useri care au pontat" stroke="var(--color-info)" strokeWidth={2.5} dot={false} />
            </ComposedChart>
          </ResponsiveContainer> : <Hint>Nu există pontaje în perioada selectată.</Hint>)}
        </AdminSheetSection>

        <AdminSheetSection title="Ore pontate" caption="Total pe platformă, în aceeași perioadă.">
          {activity && (activityData.length > 0 ? <ResponsiveContainer width="100%" height={200}>
            <ComposedChart data={activityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-line-soft)" vertical={false} />
              <XAxis
                dataKey="label"
                tickFormatter={(value: string) => activityFormat.format(new Date(value))}
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip content={<ChartTooltip format={activityFormat} />} />
              <Bar dataKey="total_hours" name="Ore" fill="var(--color-success)" radius={[6, 6, 0, 0]} />
            </ComposedChart>
          </ResponsiveContainer> : <Hint>Nu există ore în perioada selectată.</Hint>)}
        </AdminSheetSection>

        <AdminSheetSection title="Cum se folosește" caption={`Ultimele ${usage?.window_days ?? 30} zile; harta, ultimele 90.`}>
          {usageQuery.isLoading && <QueryFeedback kind="loading" message="Se încarcă statisticile de folosire…" />}
          {usageQuery.isError && (
            <QueryFeedback
              kind={usage ? 'warning' : 'error'}
              message={usage
                ? 'Nu am putut actualiza statisticile. Sunt afișate ultimele date încărcate.'
                : getErrorMessage(usageQuery.error, 'Nu am putut încărca statisticile de folosire.')}
              onRetry={() => void usageQuery.refetch()}
              isRetrying={usageQuery.isFetching}
            />
          )}
          {usage && (
            <div className="flex flex-col gap-6">
              <div className="grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-5">
                <UsageFigure label="Pontaje" value={String(usage.entries)} hint="în perioadă" />
                <UsageFigure label="Ore" value={fmtH(usage.total_hours)} hint="total platformă" />
                <UsageFigure label="Durată medie" value={fmtH(usage.avg_entry_hours)} hint="per pontaj" />
                <UsageFigure label="Corectate de manager" value={pct(usage.edited_share)} hint="din pontaje" />
                <UsageFigure label="Completate târziu" value={pct(usage.late_share)} hint="salvate la 1+ zi după" />
              </div>
              <UsageHeatmap grid={usage.heatmap} />
            </div>
          )}
        </AdminSheetSection>

        <div className="grid divide-y divide-[var(--color-line)] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          <AdminSheetSection
            title="Useri noi"
            action={
              <AdminSegmented
                label="Perioada înregistrărilor"
                value={growthPeriod}
                onChange={setGrowthPeriod}
                options={[
                  { value: GetAdminGrowthPeriod.week, label: 'Săptămânal' },
                  { value: GetAdminGrowthPeriod.month, label: 'Lunar' },
                ]}
              />
            }
          >
            {growthQuery.isLoading && <QueryFeedback kind="loading" message="Se încarcă înregistrările…" />}
            {growthQuery.isError && (
              <QueryFeedback
                kind={growth ? 'warning' : 'error'}
                message={growth
                  ? 'Nu am putut actualiza înregistrările. Sunt afișate ultimele date încărcate.'
                  : getErrorMessage(growthQuery.error, 'Nu am putut încărca înregistrările.')}
                onRetry={() => void growthQuery.refetch()}
                isRetrying={growthQuery.isFetching}
              />
            )}
            {growth && (growthData.length > 0 ? <ResponsiveContainer width="100%" height={200}>
              <ComposedChart data={growthData} margin={{ top: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-line-soft)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tickFormatter={(value: string) => dateFormatter.format(new Date(value))}
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis allowDecimals={false} fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Line type="monotone" dataKey="new_users" name="Useri noi" stroke="var(--color-primary)" strokeWidth={2.5} dot={false} />
              </ComposedChart>
            </ResponsiveContainer> : <Hint>Nu există înregistrări în perioada selectată.</Hint>)}
          </AdminSheetSection>

          <AdminSheetSection title="Retenție" caption="Din cei înscriși într-o lună, câți au fost activi în luna următoare.">
            <div className="flex flex-col gap-3.5">
              {engagement?.retention.map((point) => {
                const share = point.signed_up > 0 ? point.retained / point.signed_up : 0
                return (
                  <div key={point.month} className="flex items-center gap-3">
                    <div className="w-14 flex-shrink-0 text-[13px] text-[var(--color-ink-soft)]">
                      {monthFormatter.format(new Date(point.month))}
                    </div>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--color-surface-2)]">
                      <div
                        className={`h-full rounded-full bg-[var(--color-success)] transition-[width] duration-500 ${point.in_progress ? 'opacity-50' : ''}`}
                        style={{ width: `${share * 100}%` }}
                      />
                    </div>
                    <div
                      className="w-24 flex-shrink-0 text-right text-[13px] tabular-nums text-[var(--color-ink)]"
                      title={point.in_progress ? 'Luna următoare e cea în curs' : undefined}
                    >
                      {point.signed_up === 0 ? '—' : `${pct(share)} (${point.retained}/${point.signed_up})`}
                    </div>
                  </div>
                )
              })}
            </div>
          </AdminSheetSection>
        </div>

        <div className="grid divide-y divide-[var(--color-line)] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          <AdminSheetSection title="Planuri" caption="Câte companii are fiecare plan.">
            {companies && companies.plans.length > 0 ? (
              <PlanBar plans={companies.plans} />
            ) : companies ? (
              <p className="text-[13px] text-[var(--color-ink-muted)]">Nu există încă date despre planuri.</p>
            ) : null}
          </AdminSheetSection>

          <AdminSheetSection title="Invitații" caption="Câte au ajuns în fiecare stare.">
            <div className="flex flex-col gap-3.5">
              {funnelQuery.isLoading && <QueryFeedback kind="loading" message="Se încarcă invitațiile…" />}
              {funnelQuery.isError && (
                <QueryFeedback
                  kind={funnel ? 'warning' : 'error'}
                  message={funnel
                    ? 'Nu am putut actualiza invitațiile. Sunt afișate ultimele date încărcate.'
                    : getErrorMessage(funnelQuery.error, 'Nu am putut încărca invitațiile.')}
                  onRetry={() => void funnelQuery.refetch()}
                  isRetrying={funnelQuery.isFetching}
                />
              )}
              {funnel && funnelEntries.map((entry) => (
                <div key={entry.key} className="flex items-center gap-3">
                  <div className="w-28 flex-shrink-0 text-[13px] text-[var(--color-ink-soft)]">{entry.label}</div>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--color-surface-2)]">
                    <div
                      className="h-full rounded-full bg-[var(--color-primary)] transition-[width] duration-500"
                      style={{ width: `${(entry.count / funnelMax) * 100}%` }}
                    />
                  </div>
                  <div className="w-8 flex-shrink-0 text-right text-[14px] font-semibold text-[var(--color-ink)] tabular-nums">
                    {entry.count}
                  </div>
                </div>
              ))}
            </div>
          </AdminSheetSection>
        </div>
      </AdminSheet>
    </>
  )
}
