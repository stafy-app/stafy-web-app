export type WorkspaceMode = 'company' | 'personal'

/** The shell is decided by the route: `/me*` is the personal workspace, everything else the company's. */
export function workspaceOf(pathname: string): WorkspaceMode {
  return pathname === '/me' || pathname.startsWith('/me/') ? 'personal' : 'company'
}
