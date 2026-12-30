import type { AuditLogOut } from '@stafy/api/generated/endpoints/index.schemas'

/** Romanian label shown in the action filter dropdown and each row's action column. */
export const ACTION_LABELS: Record<string, string> = {
  'hourly_rate.created': 'Tarif activat',
  'hourly_rate.updated': 'Tarif modificat',
  'hourly_rate.deleted': 'Tarif șters',
  'bonus.set': 'Bonus setat',
  'bonus.cleared': 'Bonus șters',
  'time_entry.created': 'Pontaj adăugat',
  'time_entry.deleted': 'Pontaj șters',
  'time_entry.updated': 'Pontaj corectat',
  'time_entry.restored': 'Pontaj restaurat',
  'invitation.created': 'Invitație trimisă',
  'invitation.resent': 'Invitație retrimisă',
  'invitation.revoked': 'Invitație anulată',
  'invitation.accepted': 'Invitație acceptată',
  'invitation.rejected': 'Invitație respinsă',
  'invitation.restored': 'Invitație restaurată',
  'user.suspended': 'Angajat suspendat',
  'user.reactivated': 'Angajat reactivat',
  'user.account_updated': 'Nume actualizat',
  'user.job_title_updated': 'Funcție modificată',
  'company.settings_updated': 'Date companie actualizate',
  'company.onboarded': 'Companie configurată',
  'activity.created': 'Activitate creată',
  'activity.renamed': 'Activitate redenumită',
  'activity.deleted': 'Activitate ștearsă',
  'user.removed_from_company': 'Membru eliminat din companie',
  'company_job_title.created': 'Funcție creată',
  'company_job_title.renamed': 'Funcție redenumită',
  'company_job_title.deleted': 'Funcție ștearsă',
  'company.restricted': 'Restricție aplicată companiei',
  'company.restriction_lifted': 'Restricție ridicată',
  'user.blocked': 'Cont blocat',
  'user.unblocked': 'Cont deblocat',
}

function field(value: AuditLogOut['before'], key: string): string | undefined {
  const raw = value?.[key]
  return typeof raw === 'string' || typeof raw === 'number' ? String(raw) : undefined
}

/** One readable line summarizing before → after for a row, action-specific. */
export function formatAuditDetail(entry: AuditLogOut): string {
  const { before, after } = entry

  switch (entry.action) {
    case 'hourly_rate.created':
      return `${field(after, 'hourly_rate_gross') ?? '—'} RON/oră`
    case 'hourly_rate.updated':
      return `${field(before, 'hourly_rate_gross') ?? '—'} → ${field(after, 'hourly_rate_gross') ?? '—'} RON/oră`
    case 'bonus.set': {
      const amount = field(after, 'amount') ?? '—'
      const reason = field(after, 'reason')
      return reason ? `${amount} RON (${reason})` : `${amount} RON`
    }
    case 'bonus.cleared':
      return `${field(before, 'amount') ?? '—'} RON`
    case 'time_entry.deleted': {
      const start = field(before, 'time_start')
      const end = field(before, 'time_end')
      return start && end
        ? `${new Date(start).toLocaleString('ro-RO')} – ${new Date(end).toLocaleTimeString('ro-RO')}`
        : '—'
    }
    case 'time_entry.updated': {
      const oldStart = field(before, 'time_start')
      const newStart = field(after, 'time_start')
      return oldStart && newStart
        ? `${new Date(oldStart).toLocaleString('ro-RO')} → ${new Date(newStart).toLocaleString('ro-RO')}`
        : '—'
    }
    case 'time_entry.created':
    case 'time_entry.restored': {
      const start = field(after, 'time_start')
      const end = field(after, 'time_end')
      return start && end
        ? `${new Date(start).toLocaleString('ro-RO')} – ${new Date(end).toLocaleTimeString('ro-RO')}`
        : '—'
    }
    case 'invitation.created':
      return field(after, 'invited_email') ?? '—'
    case 'invitation.accepted':
    case 'invitation.rejected':
    case 'invitation.resent':
    case 'invitation.revoked':
      return `${field(before, 'status') ?? '—'} → ${field(after, 'status') ?? '—'}`
    case 'user.suspended':
    case 'user.reactivated':
      return ''
    case 'company.settings_updated': {
      const changed = (['name', 'city', 'address'] as const).filter((key) => field(before, key) !== field(after, key))
      return changed.map((key) => `${field(before, key) ?? '—'} → ${field(after, key) ?? '—'}`).join(', ')
    }
    case 'activity.created':
      return field(after, 'activity_name') ?? '—'
    case 'activity.renamed':
      return `${field(before, 'activity_name') ?? '—'} → ${field(after, 'activity_name') ?? '—'}`
    case 'activity.deleted':
      return field(before, 'activity_name') ?? '—'
    case 'user.removed_from_company':
      return ''
    case 'company_job_title.created':
      return field(after, 'label') ?? '—'
    case 'company_job_title.renamed':
      return `${field(before, 'label') ?? '—'} → ${field(after, 'label') ?? '—'}`
    case 'company_job_title.deleted':
      return field(before, 'label') ?? '—'
    case 'company.restricted':
      return `${field(after, 'restriction') ?? '—'} · Motiv: ${entry.reason ?? '—'}`
    case 'company.restriction_lifted':
    case 'user.blocked':
    case 'user.unblocked':
      return `Motiv: ${entry.reason ?? '—'}`
    default:
      return ''
  }
}
