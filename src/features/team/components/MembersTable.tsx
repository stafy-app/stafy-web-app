import { ChevronRight } from 'lucide-react'
import { useNavigate } from '@tanstack/react-router'
import type { TeamMemberOut } from '@stafy/api/generated/endpoints/index.schemas'
import { Avatar } from '@stafy/components/ui/Avatar'
import { hoursFmt, money0 } from '@stafy/utils/format'
import { getFullName } from '@stafy/utils/initials'
import { SoftTag } from '@stafy/components/ui/SoftTag'
import { getCompanyRoleLabel } from '@stafy/features/team/roles'
import { MOBILE_ROW, ROW_ARROW } from '@stafy/components/ui/rows'

interface MembersTableProps {
  members: TeamMemberOut[]
  /** Short month name for the column headers, e.g. "Dec". */
  monthLabel: string
}

const TH = 'h-9 px-3 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted'
const TD = 'h-14 px-3 text-[13px]'
const dateFormatter = new Intl.DateTimeFormat('ro-RO', { day: '2-digit', month: '2-digit', year: 'numeric' })

function RoleTags({ member }: { member: TeamMemberOut }) {
  const role = member.user.role
  return (
    <>
      {(role === 'manager' || role === 'owner') && <SoftTag>{getCompanyRoleLabel(role)}</SoftTag>}
      {member.user.is_active === false && <SoftTag>Inactiv</SoftTag>}
    </>
  )
}

/** Dense table on desktop, list rows on phones. Row click opens the employee. */
export function MembersTable({ members, monthLabel }: MembersTableProps) {
  const navigate = useNavigate()
  const open = (member: TeamMemberOut) =>
    void navigate({ to: '/team/$employeeId', params: { employeeId: String(member.user.id) } })
  const nameOf = (member: TeamMemberOut) => getFullName(member.user)

  return (
    <>
      <ul className="m-0 list-none p-0 md:hidden">
        {members.map((member, index) => {
          const zero = member.total_hours === 0
          return (
            <li key={member.user.id} className={index ? 'border-t border-line-soft' : ''}>
              <button
                type="button"
                onClick={() => open(member)}
                aria-label={`${nameOf(member)}. Deschide detaliile`}
                className={MOBILE_ROW}
              >
                <Avatar firstName={member.user.first_name} lastName={member.user.last_name} size={38} lift />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 text-[15px] font-semibold">
                    <span className="truncate">{nameOf(member)}</span>
                    <RoleTags member={member} />
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 whitespace-nowrap text-[13px] text-ink-muted">
                    <span className="truncate">{member.user.email}</span>
                    {member.rate_activities.length === 0 && <SoftTag tone="warning">Fără tarif</SoftTag>}
                  </span>
                </span>
                <span className="shrink-0 text-right tabular-nums">
                  <span className={`block text-[15px] font-semibold ${zero ? 'text-ink-muted' : ''}`}>
                    {zero ? '—' : `${money0.format(parseFloat(member.estimated_gross))} RON`}
                  </span>
                  <span className="mt-0.5 block text-xs text-ink-muted">
                    {hoursFmt.format(member.total_hours)} h · {monthLabel}
                  </span>
                </span>
                <ChevronRight aria-hidden="true" className={`size-4 shrink-0 text-ink-muted ${ROW_ARROW}`} />
              </button>
            </li>
          )
        })}
      </ul>

      <table className="hidden w-full border-collapse md:table">
        <thead>
          <tr>
            <th className={`${TH} pl-[18px]`}>Angajat</th>
            <th className={TH}>Tarife</th>
            <th className={TH}>În firmă din</th>
            <th className={`${TH} text-right`}>Ore · {monthLabel}</th>
            <th className={`${TH} text-right`}>De plată (brut)</th>
            <th className="w-px p-0" />
          </tr>
        </thead>
        <tbody>
          {members.map((member) => {
            const zero = member.total_hours === 0
            return (
              <tr
                key={member.user.id}
                tabIndex={0}
                onClick={() => open(member)}
                onKeyDown={(event) => event.key === 'Enter' && open(member)}
                aria-label={`${nameOf(member)}. Deschide detaliile`}
                className="group row-hover border-t border-line-soft focus-visible:outline-none"
              >
                <td className={`${TD} w-[34%] pl-[18px]`}>
                  <span className="flex items-center gap-2.5">
                    <Avatar firstName={member.user.first_name} lastName={member.user.last_name} size={28} lift />
                    <span className="min-w-0">
                      <span className="flex items-center gap-2 font-semibold">
                        {nameOf(member)}
                        <RoleTags member={member} />
                      </span>
                      <span className="block text-xs text-ink-muted">{member.user.email}</span>
                    </span>
                  </span>
                </td>
                <td className={TD}>
                  {member.rate_activities.length > 0 ? (
                    <span className="text-ink-soft">{member.rate_activities.join(', ')}</span>
                  ) : (
                    <SoftTag tone="warning">Fără tarif</SoftTag>
                  )}
                </td>
                <td className={`${TD} tabular-nums text-ink-muted`}>{dateFormatter.format(new Date(member.joined_at))}</td>
                <td className={`${TD} text-right font-semibold tabular-nums ${zero ? 'text-ink-muted' : ''}`}>
                  {zero ? '—' : `${hoursFmt.format(member.total_hours)} h`}
                </td>
                <td className={`${TD} text-right font-semibold tabular-nums ${zero ? 'text-ink-muted' : ''}`}>
                  {zero ? '—' : `${money0.format(parseFloat(member.estimated_gross))} RON`}
                </td>
                <td className="h-14 pl-2 pr-3 text-ink-muted">
                  <ChevronRight aria-hidden="true" className={`hover-reveal size-4 group-hover:opacity-100 group-focus-visible:opacity-100 ${ROW_ARROW}`} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </>
  )
}
