import { useNavigate } from '@tanstack/react-router'
import { useMemo } from 'react'
import type { CompanyDashboardOut, TeamMemberOut } from '@stafy/api/generated/endpoints/index.schemas'
import { HoursKpi, PayKpi, PeopleKpi, RateKpi } from '@stafy/components/kpi/KpiParts'
import { getFullName } from '@stafy/utils/initials'
import { daysInMonth, weekdaysIn } from '@stafy/utils/period'
import type { FilledDay } from '@stafy/features/dashboard/utils'

interface KpiStripProps {
  dashboard: CompanyDashboardOut
  days: FilledDay[]
  members: TeamMemberOut[]
  /** Ids of people with at least one entry this month. */
  clocked: Set<number>
  year: number
  month: number
  isCurrent: boolean
}

/** The four key figures of the company: pay, hours, average rate (shared cards) and people. */
export function KpiStrip({ dashboard, days, members, clocked, year, month, isCurrent }: KpiStripProps) {
  const navigate = useNavigate()
  const today = isCurrent ? new Date().getDate() : daysInMonth(year, month)
  const mix = useMemo(() => {
    const byId = new Map<number, { id: number; name: string; hours: number; gross: number }>()
    for (const d of days) {
      for (const a of d.activities) {
        const slot = byId.get(a.activity_id) ?? { id: a.activity_id, name: a.activity_name, hours: 0, gross: 0 }
        slot.hours += a.hours
        slot.gross += parseFloat(a.gross)
        byId.set(a.activity_id, slot)
      }
    }
    return [...byId.values()].sort((a, b) => b.hours - a.hours)
  }, [days])

  const hours = mix.reduce((s, a) => s + a.hours, 0)
  const avg = hours ? Math.round(mix.reduce((s, a) => s + a.gross, 0) / hours) : 0
  const rates = mix.map((a) => Math.round(a.gross / a.hours))
  const worked = days.filter((d) => d.hours > 0)
  const peak = worked.reduce<FilledDay | null>((best, d) => (!best || d.hours > best.hours ? d : best), null)
  const monthName = new Date(year, month - 1, 1).toLocaleDateString('ro-RO', { month: 'short' })
  const active = members.filter((m) => m.user.is_active !== false)
  const isClocked = (m: TeamMemberOut) => m.user.id != null && clocked.has(m.user.id)

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <PayKpi pay={parseFloat(dashboard.total_gross_salary)} daily={days.map((d) => d.gross)} today={today} isCurrent={isCurrent} year={year} month={month} onClick={() => void navigate({ to: '/reports' })} />
      <HoursKpi
        hours={dashboard.total_hours}
        daily={days.map((d) => d.hours)}
        year={year}
        month={month}
        onClick={() => document.getElementById('co-daily')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
        foot={peak ? `${worked.length} ${worked.length === 1 ? 'zi' : 'zile'} cu pontaje · vârf ${peak.day} ${monthName}` : 'Nicio oră pontată'}
      />
      <RateKpi avg={avg} mix={mix} foot={rates.length > 1 ? `între ${Math.min(...rates)} și ${Math.max(...rates)} RON/h` : 'Brut, din pontajele lunii'} />
      <PeopleKpi
        onClick={() => void navigate({ to: '/team' })}
        count={dashboard.active_employee_count}
        people={active.flatMap((m) =>
          m.user.id == null ? [] : [{ id: m.user.id, firstName: m.user.first_name, lastName: m.user.last_name, name: getFullName(m.user) || m.user.email || '', hours: isClocked(m) ? m.total_hours : 0 }],
        )}
        foot={`${active.filter((m) => isClocked(m)).length} din ${active.length} au pontat luna aceasta · ${weekdaysIn(year, month)} zile lucrătoare`}
      />
    </div>
  )
}
