import { useNavigate } from '@tanstack/react-router'
import { CheckCircle2, ChevronRight, Mail, Wallet } from 'lucide-react'
import type { InvitationOut, TeamMemberOut } from '@stafy/api/generated/endpoints/index.schemas'
import { Avatar } from '@stafy/components/ui/Avatar'
import { getFullName } from '@stafy/utils/initials'
import { InfoTip } from '@stafy/components/ui/InfoTip'
import { CARD } from '@stafy/components/ui/Card'

interface AttentionCardProps {
  members: TeamMemberOut[]
  invitations: InvitationOut[]
}

const dateFmt = new Intl.DateTimeFormat('ro-RO', { day: 'numeric', month: 'short' })
const ROW = 'group item-in flex w-full items-center gap-3 border-t border-line-soft px-4 py-2.5 text-left transition-colors hover:bg-ink/[0.035] active:bg-ink/[0.06] motion-reduce:transition-none'
const GO = 'hover-reveal size-4 shrink-0 text-ink-muted group-hover:opacity-100 group-focus-visible:opacity-100'
/** Rows enter one after another. */
const enter = (i: number) => ({ animationDelay: `${120 + i * 50}ms` })

/** Things that block work: active people without a rate (cannot clock) and invitations nobody answered. */
export function AttentionCard({ members, invitations }: AttentionCardProps) {
  const navigate = useNavigate()
  const noRate = members.filter((m) => m.user.is_active !== false && m.rate_activities.length === 0)
  const pending = invitations.filter((i) => i.status === 'pending')
  const count = noRate.length + pending.length

  return (
    <section aria-label="Necesită atenție" className={`${CARD} flex min-w-0 flex-col overflow-hidden`}>
      <div className="flex flex-col gap-1 px-4 pb-3 pt-4">
        <span className="flex items-center gap-1.5 text-[13px] font-medium text-ink-soft">
          Necesită atenție
          <InfoTip text="Angajați activi fără niciun tarif (nu pot ponta) și invitații trimise la care nu s-a răspuns încă." />
        </span>
        <span className="flex items-baseline gap-2">
          <span className="text-[28px] font-bold leading-tight tracking-[-0.02em] tabular-nums">{count}</span>
          <span className="text-sm font-medium text-ink-soft">{count === 1 ? 'lucru de rezolvat' : 'lucruri de rezolvat'}</span>
        </span>
      </div>
      {count === 0 && (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 border-t border-line-soft px-4 py-8 text-center">
          <CheckCircle2 className="size-5 text-success" aria-hidden="true" />
          <span className="text-sm font-semibold text-ink-soft">Toți au tarife și nicio invitație nu așteaptă.</span>
        </div>
      )}
      {noRate.map((m, i) => {
        const name = getFullName(m.user) || m.user.email
        return (
          <button
            key={`r${m.user.id}`}
            type="button"
            className={ROW}
            style={enter(i)}
            onClick={() => void navigate({ to: '/team/$employeeId', params: { employeeId: String(m.user.id) } })}
          >
            <Avatar firstName={m.user.first_name} lastName={m.user.last_name} size={32} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{name}</span>
              <span className="flex items-center gap-1.5 text-xs text-ink-muted">
                <Wallet className="size-3 text-warning" aria-hidden="true" />
                Fără tarif · nu poate ponta
              </span>
            </span>
            <ChevronRight className={GO} aria-hidden="true" />
          </button>
        )
      })}
      {pending.map((i, k) => (
        <button key={`i${i.id}`} type="button" className={ROW} style={enter(noRate.length + k)} onClick={() => void navigate({ to: '/invitations' })}>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-2 text-ink-muted">
            <Mail className="size-4" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{i.invited_email}</span>
            <span className="block truncate text-xs text-ink-muted">
              Invitație fără răspuns din {dateFmt.format(new Date(i.resent_at ?? i.created_at))}
            </span>
          </span>
          <ChevronRight className={GO} aria-hidden="true" />
        </button>
      ))}
    </section>
  )
}
