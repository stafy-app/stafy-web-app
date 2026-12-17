export function getInitials(firstName?: string | null, lastName?: string | null): string {
  const initials = `${firstName?.[0] ?? ''}${lastName?.[0] ?? ''}`.toUpperCase()
  return initials || '—'
}

/** "First Last", skipping a missing part; empty string when both are missing. */
export function getFullName(user?: { first_name?: string | null; last_name?: string | null } | null): string {
  return [user?.first_name, user?.last_name].filter(Boolean).join(' ')
}
