import { StatusDot } from '@stafy/components/ui/StatusDot'
import { INVITATION_STATUS } from '@stafy/features/invitations/utils'

export function InvitationStatus({ status }: { status: string }) {
  const meta = INVITATION_STATUS[status] ?? { label: status, tone: 'neutral' as const }
  return (
    <StatusDot tone={meta.tone} pulse={status === 'pending'}>
      {meta.label}
    </StatusDot>
  )
}
