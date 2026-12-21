import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Check, Clock } from 'lucide-react'
import type { InvitationOut } from '@stafy/api/generated/endpoints/index.schemas'
import { Sheet } from '@stafy/components/ui/Sheet'
import { ICONS } from '@stafy/lib/icons'
import { getInvitationRoleLabel } from '@stafy/features/invitations/invitationRole'
import { InvitationStatus } from '@stafy/features/invitations/components/InvitationStatus'
import {
  INVITATION_TTL_DAYS,
  daysUntil,
  formatInvitationDate,
  isOpenInvitation,
  relativeDays,
} from '@stafy/features/invitations/utils'

interface InvitationDetailsProps {
  invitation: InvitationOut | null
  onClose: () => void
  onResend: (invitation: InvitationOut) => void
  onCancel: (invitation: InvitationOut) => void
}

interface Step {
  label: string
  date: string
  done: boolean
  dot?: string
  hint?: string
}

const BANNER_TONE = {
  info: 'bg-surface-2 text-ink-soft',
  warn: 'bg-warning/14 text-warning-text',
  ok: 'bg-success/12 text-ink',
} as const

export function InvitationDetails({ invitation, onClose, onResend, onCancel }: InvitationDetailsProps) {
  const navigate = useNavigate()
  // Keep the last invitation while the sheet plays its exit animation.
  const [last, setLast] = useState(invitation)
  if (invitation && invitation !== last) setLast(invitation)
  const i = invitation ?? last

  let body = null
  let footer = null
  if (i) {
    const open = isOpenInvitation(i)
    const expires = formatInvitationDate(i.expires_at)
    const banner =
      i.status === 'pending'
        ? { tone: daysUntil(i.expires_at) <= 2 ? 'warn' : 'info', icon: Clock, text: <>Așteaptă răspuns. Linkul expiră <b>{relativeDays(i.expires_at)}</b>, pe {expires}.</> }
        : i.status === 'expired'
          ? { tone: 'info', icon: Clock, text: `Linkul a expirat pe ${expires} fără răspuns. Retrimite-o ca să mai fie valabilă încă ${INVITATION_TTL_DAYS} zile.` }
          : i.status === 'accepted'
            ? { tone: 'ok', icon: Check, text: `A acceptat pe ${i.responded_at ? formatInvitationDate(i.responded_at) : '—'} și face parte din echipă.` }
            : { tone: 'info', icon: ICONS.close, text: `A respins invitația pe ${i.responded_at ? formatInvitationDate(i.responded_at) : '—'}.` }
    const BannerIcon = banner.icon

    const steps: Step[] = [{ label: `Trimisă de ${i.sent_by_name}`, date: formatInvitationDate(i.created_at), done: true }]
    if (i.resent_at) steps.push({ label: 'Retrimisă', date: formatInvitationDate(i.resent_at), done: true })
    if (i.status === 'accepted') steps.push({ label: 'Acceptată', date: i.responded_at ? formatInvitationDate(i.responded_at) : '—', done: true, dot: 'bg-success' })
    else if (i.status === 'rejected') steps.push({ label: 'Respinsă', date: i.responded_at ? formatInvitationDate(i.responded_at) : '—', done: true, dot: 'bg-ink-muted' })
    else if (i.status === 'expired') steps.push({ label: 'A expirat', date: expires, done: true, dot: 'bg-ink-muted' })
    else steps.push({ label: 'Expiră', date: expires, done: false, hint: relativeDays(i.expires_at) })

    body = (
      <>
        <div className="flex items-center gap-3 pt-1">
          <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-2 text-ink-soft">
            <ICONS.mail className="size-[18px]" />
          </span>
          <div className="min-w-0">
            <div title={i.invited_email} className="truncate text-[15px] font-bold">{i.invited_email}</div>
            <div className="mt-0.5"><InvitationStatus status={i.status} /></div>
          </div>
        </div>

        <div className={`mt-3.5 flex items-start gap-2.5 rounded-[10px] px-3 py-2.5 text-[13px] leading-snug ${BANNER_TONE[banner.tone as keyof typeof BANNER_TONE]}`}>
          <BannerIcon aria-hidden="true" className="mt-px size-[15px] shrink-0" />
          <span>{banner.text}</span>
        </div>

        <h3 className="mb-1.5 mt-[18px] text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Detalii</h3>
        <dl className="m-0">
          {[['Rol', getInvitationRoleLabel(i.invited_role)], ['Trimisă de', i.sent_by_name]].map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-4 border-b border-line-soft py-2.5">
              <dt className="text-[13px] text-ink-muted">{k}</dt>
              <dd className="m-0 text-right text-[13px] font-semibold">{v}</dd>
            </div>
          ))}
        </dl>

        <h3 className="mb-1.5 mt-[18px] text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Istoric</h3>
        <ol className="m-0 list-none p-0">
          {steps.map((step, index) => (
            <li key={step.label} className={`relative flex gap-3 ${index < steps.length - 1 ? 'pb-3.5' : ''}`}>
              {index < steps.length - 1 && <span aria-hidden="true" className="absolute bottom-0 left-1 top-3.5 w-px bg-line" />}
              <span
                aria-hidden="true"
                className={`mt-[5px] size-[9px] shrink-0 rounded-full ${
                  step.done ? (step.dot ?? 'bg-ink-soft') : 'border-[1.5px] border-ink-muted bg-surface'
                }`}
              />
              <span className="flex flex-1 justify-between gap-3 text-[13px]">
                <span className={`font-semibold ${step.done ? 'text-ink' : 'text-ink-soft'}`}>{step.label}</span>
                <span className="tabular-nums text-ink-muted">{step.date}{step.hint ? ` · ${step.hint}` : ''}</span>
              </span>
            </li>
          ))}
        </ol>
      </>
    )

    footer = open ? (
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-ghost btn-sm gap-1.5 text-error hover:bg-error/10" onClick={() => onCancel(i)}>
          <ICONS.trash className="size-3.5" />
          Anulează invitația
        </button>
        <span className="flex-1" />
        <button type="button" className="btn btn-primary btn-sm gap-1.5" onClick={() => onResend(i)}>
          <ICONS.send className="size-3.5" />
          Retrimite invitația
        </button>
      </div>
    ) : (
      <div className="flex items-center justify-end gap-2">
        <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
          Închide
        </button>
        {i.status === 'accepted' && i.invited_user_id != null && (
          <button
            type="button"
            className="btn btn-sm gap-1"
            onClick={() => {
              onClose()
              void navigate({ to: '/team/$employeeId', params: { employeeId: String(i.invited_user_id) } })
            }}
          >
            Vezi profilul
            <ICONS.chevronRight className="size-3.5" />
          </button>
        )}
      </div>
    )
  }

  return (
    <Sheet open={invitation != null} onClose={onClose} title="Invitație" footer={footer}>
      {body}
    </Sheet>
  )
}
