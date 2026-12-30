import type { TeamMemberOut } from '@stafy/api/generated/endpoints/index.schemas'
import { showToast } from '@stafy/lib/toast'
import { MONTHS_RO } from '@stafy/utils/period'
import { getCompanyRoleLabel } from '@stafy/features/team/roles'
import { fmtH } from '@stafy/utils/format'

const gross = new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 0 })

function csvField(value: string): string {
  return `"${value.replace(/"/g, '""')}"`
}

export function exportTeamCsv(members: TeamMemberOut[], year: number, month: number) {
  const header = ['nume', 'email', 'rol', 'în firmă din', 'status', 'ore', 'delta', 'sumă brută (RON)', 'tarife', 'activități']
  const rows = members.map((member) => [
    `${member.user.first_name ?? ''} ${member.user.last_name ?? ''}`.trim(),
    member.user.email ?? '',
    getCompanyRoleLabel(member.user.role),
    member.joined_at.slice(0, 10),
    member.user.is_active ? 'Activ' : 'Inactiv',
    fmtH(member.total_hours),
    fmtH(member.delta_vs_previous_month),
    gross.format(parseFloat(member.estimated_gross)),
    member.rate_activities.join('; '),
    member.activities.join('; '),
  ])

  const csv = [header, ...rows].map((row) => row.map(csvField).join(',')).join('\r\n')
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = `echipa-stafy-${MONTHS_RO[month - 1]}-${year}.csv`
  link.click()

  URL.revokeObjectURL(url)
  showToast('Fișierul CSV a fost descărcat.')
}
