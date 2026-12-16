import type { InvitationOut } from '@stafy/api/generated/endpoints/index.schemas'

export const INVITATION_TTL_DAYS = 7

const dateFormatter = new Intl.DateTimeFormat('ro-RO', { day: '2-digit', month: '2-digit', year: 'numeric' })

export function formatInvitationDate(iso: string): string {
  return dateFormatter.format(new Date(iso))
}

/** Calendar days from today to `iso` (negative = in the past). */
export function daysUntil(iso: string, now = new Date()): number {
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  return Math.round((day(new Date(iso)) - day(now)) / 86_400_000)
}

/** "azi", "mâine", "în 3 zile", "acum 2 zile". */
export function relativeDays(iso: string): string {
  const n = daysUntil(iso)
  if (n === 0) return 'azi'
  if (n === 1) return 'mâine'
  if (n === -1) return 'ieri'
  return n > 0 ? `în ${n} zile` : `acum ${-n} zile`
}

export const INVITATION_STATUSES = ['pending', 'accepted', 'expired', 'rejected'] as const

export const INVITATION_STATUS: Record<string, { label: string; tone: 'warning' | 'success' | 'neutral' }> = {
  pending: { label: 'În așteptare', tone: 'warning' },
  accepted: { label: 'Acceptată', tone: 'success' },
  expired: { label: 'Expirată', tone: 'neutral' },
  rejected: { label: 'Respinsă', tone: 'neutral' },
}

/** Only these can be resent or cancelled. */
export const isOpenInvitation = (invitation: InvitationOut) =>
  invitation.status === 'pending' || invitation.status === 'expired'
