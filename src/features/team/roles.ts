const LABELS: Record<string, string> = { owner: 'Owner', manager: 'Manager', employee: 'Angajat' }

export const COMPANY_ROLES = ['employee', 'manager', 'owner'] as const

/** Romanian label for a roster row's role ('owner' | 'manager' | 'employee'). */
export function getCompanyRoleLabel(role?: string | null): string {
  return (role && LABELS[role]) || '—'
}
