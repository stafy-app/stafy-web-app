import { useState } from 'react'
import { Sheet } from '@stafy/components/ui/Sheet'
import { Segmented } from '@stafy/components/ui/Segmented'
import { InfoTip } from '@stafy/components/ui/InfoTip'
import { ICONS } from '@stafy/lib/icons'
import { useProfile } from '@stafy/hooks/useProfile'
import { InvitationInInvitedRole, type InvitationIn } from '@stafy/api/generated/endpoints/index.schemas'
import { useSendInvitation } from '@stafy/features/invitations/hooks/useInvitations'

interface InviteDialogProps {
  open: boolean
  onClose: () => void
  /** Called with the invited email after the invitation was sent. */
  onSent: (email: string) => void
}

type Role = InvitationIn['invited_role']

const ROLE_OPTIONS: { value: Role; label: string }[] = [
  { value: InvitationInInvitedRole.employee, label: 'Angajat' },
  { value: InvitationInInvitedRole.manager, label: 'Manager' },
]

export function InviteDialog({ open, onClose, onSent }: InviteDialogProps) {
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<Role>(InvitationInInvitedRole.employee)
  const send = useSendInvitation()
  const { data: profile } = useProfile()
  // Only the owner can invite another manager.
  const canInviteManager = profile?.is_own_company ?? false
  const valid = /.+@.+\..+/.test(email.trim())

  function submit() {
    if (!valid || send.isPending) return
    const invited_email = email.trim()
    send.mutate(
      { invited_email, invited_role: canInviteManager ? role : InvitationInInvitedRole.employee },
      {
        onSuccess: () => {
          setEmail('')
          setRole(InvitationInInvitedRole.employee)
          onClose()
          onSent(invited_email)
        },
      },
    )
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Invită un angajat"
      titleExtra={<InfoTip size={15} text="Primește un email cu link de înregistrare și intră automat în companie când acceptă." />}
      footer={
        <div className="flex items-center justify-end gap-2">
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            Renunță
          </button>
          <button type="button" className="btn btn-primary btn-sm gap-1.5" disabled={!valid || send.isPending} onClick={submit}>
            {send.isPending ? <span className="loading loading-spinner loading-xs" /> : <ICONS.send className="size-3.5" />}
            Trimite invitația
          </button>
        </div>
      }
    >
      <form
        className="flex flex-col gap-4 pt-1.5"
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <div>
          <label htmlFor="invite-email" className="mb-1.5 block text-xs font-semibold text-ink-soft">
            Email
          </label>
          <input
            id="invite-email"
            type="email"
            autoComplete="off"
            placeholder="nume@companie.ro"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="input w-full"
          />
        </div>
        {canInviteManager && (
          <div>
            <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
              Rol
              <InfoTip
                size={13}
                text="Angajatul își vede doar propriile pontaje și tarife. Managerul vede toată echipa, setează tarife și invită oameni."
              />
            </span>
            <Segmented full label="Rol" value={role} onChange={setRole} options={ROLE_OPTIONS} />
          </div>
        )}
      </form>
    </Sheet>
  )
}
