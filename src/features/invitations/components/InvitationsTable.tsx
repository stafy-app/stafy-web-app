import { ChevronRight } from 'lucide-react'
import type { InvitationOut } from '@stafy/api/generated/endpoints/index.schemas'
import { ICONS } from '@stafy/lib/icons'
import { getInvitationRoleLabel } from '@stafy/utils/invitationRole'
import { InvitationStatus } from '@stafy/features/invitations/components/InvitationStatus'
import { formatInvitationDate, isOpenInvitation } from '@stafy/features/invitations/utils'
import { MOBILE_ROW, ROW_ARROW } from '@stafy/components/ui/rows'

interface InvitationsTableProps {
  invitations: InvitationOut[]
  onOpen: (invitation: InvitationOut) => void
  onResend: (invitation: InvitationOut) => void
  onCancel: (invitation: InvitationOut) => void
}

const TH = 'h-9 px-3 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted'
const TD = 'h-12 px-3 text-[13px]'

/** Dense table on desktop (actions appear on hover), tappable rows on phones. */
export function InvitationsTable({ invitations, onOpen, onResend, onCancel }: InvitationsTableProps) {
  return (
    <>
      <ul className="m-0 list-none p-0 md:hidden">
        {invitations.map((invitation, index) => (
          <li key={invitation.id} className={index ? 'border-t border-line-soft' : ''}>
            <button
              type="button"
              onClick={() => onOpen(invitation)}
              aria-label={`Invitația pentru ${invitation.invited_email}. Deschide detaliile`}
              className={MOBILE_ROW}
            >
              <span aria-hidden="true" className="flex size-[38px] shrink-0 items-center justify-center rounded-full bg-surface-2 text-ink-soft">
                <ICONS.mail className="size-[17px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-semibold">{invitation.invited_email}</span>
                <span className="mt-0.5 flex items-center gap-2 whitespace-nowrap text-[13px] text-ink-muted">
                  <InvitationStatus status={invitation.status} />
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{getInvitationRoleLabel(invitation.invited_role)}</span>
                </span>
              </span>
              <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-ink-muted" />
            </button>
          </li>
        ))}
      </ul>

      <table className="hidden w-full border-collapse md:table">
        <thead>
          <tr>
            <th className={`${TH} pl-[18px]`}>Email</th>
            <th className={TH}>Rol</th>
            <th className={TH}>Stare</th>
            <th className={TH}>Trimisă</th>
            <th className={TH}>Răspuns</th>
            <th className="w-px p-0" />
          </tr>
        </thead>
        <tbody>
          {invitations.map((invitation) => (
            <tr
              key={invitation.id}
              tabIndex={0}
              onClick={() => onOpen(invitation)}
              onKeyDown={(event) => event.target === event.currentTarget && event.key === 'Enter' && onOpen(invitation)}
              aria-label={`Invitația pentru ${invitation.invited_email}. Deschide detaliile`}
              className="group row-hover border-t border-line-soft focus-visible:outline-none"
            >
              <td className={`${TD} w-[32%] pl-[18px] font-semibold`}>{invitation.invited_email}</td>
              <td className={`${TD} text-ink-soft`}>{getInvitationRoleLabel(invitation.invited_role)}</td>
              <td className={TD}>
                <InvitationStatus status={invitation.status} />
              </td>
              <td className={`${TD} tabular-nums text-ink-muted`}>{formatInvitationDate(invitation.resent_at ?? invitation.created_at)}</td>
              <td className={`${TD} tabular-nums text-ink-muted`}>
                {invitation.responded_at ? formatInvitationDate(invitation.responded_at) : '—'}
              </td>
              <td className="h-12 pr-2 text-right" onClick={(event) => event.stopPropagation()}>
                {isOpenInvitation(invitation) ? (
                  <span className="inline-flex gap-0.5 hover-reveal group-hover:opacity-100 group-focus-within:opacity-100">
                    <button
                      type="button"
                      title="Retrimite"
                      aria-label={`Retrimite invitația către ${invitation.invited_email}`}
                      onClick={() => onResend(invitation)}
                      className="btn btn-ghost btn-square btn-xs"
                    >
                      <ICONS.refresh className="size-[15px]" />
                    </button>
                    <button
                      type="button"
                      title="Anulează invitația"
                      aria-label={`Anulează invitația pentru ${invitation.invited_email}`}
                      onClick={() => onCancel(invitation)}
                      className="btn btn-ghost btn-square btn-xs hover:text-error"
                    >
                      <ICONS.close className="size-[15px]" />
                    </button>
                  </span>
                ) : (
                  <span className="inline-flex px-1 text-ink-muted">
                    <ChevronRight aria-hidden="true" className={`size-4 ${ROW_ARROW}`} />
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
