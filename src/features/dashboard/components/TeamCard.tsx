import { Link, useNavigate } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import type { CompanyMemberOut, TeamMemberOut } from '@stafy/api/generated/endpoints/index.schemas'
import { Avatar } from '@stafy/components/ui/Avatar'
import { getFullName } from '@stafy/utils/initials'
import { getActivityColor } from '@stafy/utils/activityColor'
import { getCompanyRoleLabel } from '@stafy/features/team/roles'
import { CARD, CARD_HEAD, CARD_SUB, CARD_TITLE } from '@stafy/components/ui/Card'
import { fmtH, fmtRon } from '@stafy/utils/format'
import { MOBILE_ROW, ROW_ARROW } from '@stafy/components/ui/rows'

interface TeamCardProps {
  members: TeamMemberOut[]
  /** Per-person activity hours of the month, keyed by user id. */
  breakdown: Map<number, CompanyMemberOut>
  monthLabel: string
}

const TH = 'h-9 px-3 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted'
const TD = 'px-3 text-[13px]'
const nameOf = (m: TeamMemberOut) => getFullName(m.user) || (m.user.email ?? '')

function MixBar({ activities, className }: { activities: CompanyMemberOut['activities']; className: string }) {
  return (
    <span aria-hidden="true" className={`flex shrink-0 gap-0.5 ${className}`}>
      {activities.map((a) => (
        <span key={a.activity_id} className="rounded-full" style={{ flex: a.hours, background: getActivityColor(a.activity_id) }} />
      ))}
    </span>
  )
}

/** Everyone on the team this month: activity mix, hours, average rate, gross. Row opens the employee. */
export function TeamCard({ members, breakdown, monthLabel }: TeamCardProps) {
  const navigate = useNavigate()
  const rows = members
    .map((m) => ({ m, activities: breakdown.get(m.user.id ?? -1)?.activities ?? [], hours: m.total_hours ?? 0, gross: parseFloat(m.estimated_gross) }))
    .sort((a, b) => b.hours - a.hours || nameOf(a.m).localeCompare(nameOf(b.m)))
  const open = (m: TeamMemberOut) => void navigate({ to: '/team/$employeeId', params: { employeeId: String(m.user.id) } })
  const dash = <span className="text-ink-muted">—</span>

  return (
    <section className={`${CARD} overflow-hidden`}>
      <div className={CARD_HEAD}>
        <div>
          <h2 className={CARD_TITLE}>Echipa</h2>
          <p className={CARD_SUB}>{monthLabel} · sume brute</p>
        </div>
        <Link to="/team" className="inline-flex items-center gap-1 text-[13px] font-semibold text-ink-soft hover:text-ink">
          Toată echipa <ChevronRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <ul className="m-0 list-none p-0 md:hidden">
        {rows.map(({ m, activities, hours, gross }, i) => (
          <li key={m.user.id} className={i ? 'border-t border-line-soft' : ''}>
            <button type="button" onClick={() => open(m)} aria-label={`${nameOf(m)}. Deschide detaliile`} className={MOBILE_ROW}>
              <Avatar firstName={m.user.first_name} lastName={m.user.last_name} size={36} lift />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-semibold">{nameOf(m)}</span>
                <span className="mt-1 flex items-center gap-2 text-[13px] text-ink-muted">
                  {hours === 0 ? (
                    'Nicio oră luna aceasta'
                  ) : (
                    <>
                      <MixBar activities={activities} className="h-[5px] w-16" />
                      <span className="tabular-nums">{fmtH(hours)}</span>
                    </>
                  )}
                </span>
              </span>
              <span className={`shrink-0 text-[15px] font-semibold tabular-nums ${hours === 0 ? 'text-ink-muted' : ''}`}>{hours === 0 ? '—' : fmtRon(gross)}</span>
              <ChevronRight className={`size-4 shrink-0 text-ink-muted ${ROW_ARROW}`} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>

      <table className="hidden w-full border-collapse md:table">
        <thead>
          <tr>
            <th className={`${TH} pl-[18px]`}>Angajat</th>
            <th className={`${TH} w-full`}>Activități</th>
            <th className={`${TH} text-right`}>Ore</th>
            <th className={`${TH} text-right`}>Tarif mediu</th>
            <th className={`${TH} text-right`}>De plată</th>
            <th className="w-px p-0" />
          </tr>
        </thead>
        <tbody>
          {rows.map(({ m, activities, hours, gross }) => {
            const zero = hours === 0
            return (
              <tr key={m.user.id} tabIndex={0} onClick={() => open(m)} onKeyDown={(e) => e.key === 'Enter' && open(m)} aria-label={`${nameOf(m)}. Deschide detaliile`} className="group row-hover border-t border-line-soft focus-visible:outline-none">
                <td className={`${TD} h-14 whitespace-nowrap pl-[18px] pr-7`}>
                  <span className="flex items-center gap-2.5">
                    <Avatar firstName={m.user.first_name} lastName={m.user.last_name} size={28} lift />
                    <span>
                      <span className="block font-semibold">{nameOf(m)}</span>
                      <span className="block text-xs text-ink-muted">{getCompanyRoleLabel(m.user.role)}</span>
                    </span>
                  </span>
                </td>
                <td className={TD}>
                  {zero ? (
                    dash
                  ) : (
                    <span className="flex items-center gap-2.5" title={activities.map((a) => `${a.activity_name}: ${fmtH(a.hours)}`).join(' · ')}>
                      <MixBar activities={activities} className="h-1.5 w-[110px]" />
                      <span className="truncate text-ink-muted">{activities.map((a) => a.activity_name).join(', ')}</span>
                    </span>
                  )}
                </td>
                <td className={`${TD} text-right font-semibold tabular-nums`}>{zero ? dash : fmtH(hours)}</td>
                <td className={`${TD} text-right tabular-nums text-ink-muted`}>{zero ? dash : `${Math.round(gross / hours)} RON/h`}</td>
                <td className={`${TD} text-right font-semibold tabular-nums`}>{zero ? dash : fmtRon(gross)}</td>
                <td className="pl-2 pr-3 text-ink-muted">
                  <ChevronRight aria-hidden="true" className={`hover-reveal size-4 group-hover:opacity-100 group-focus-visible:opacity-100 ${ROW_ARROW}`} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}
