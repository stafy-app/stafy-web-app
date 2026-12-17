import type { LucideIcon } from 'lucide-react'
import type { RegisteredRouter } from '@tanstack/react-router'
import type { WorkspaceMode } from '@stafy/utils/workspaceMode'
import type { ThemePreference } from '@stafy/lib/theme'

/** Every real route path: a command pointing at a removed route stops the build. */
export type AppPath = keyof RegisteredRouter['routesByPath']

export type CommandGroup = 'Pagini' | 'Acțiuni' | 'Ajutor'

/** What a command's visibility and hint may depend on. */
export interface CommandContext {
  workspace: WorkspaceMode
  /** Owner, manager or platform admin: has both the company and the personal shell. */
  canSwitch: boolean
  /** Plan or restriction blocks writes. */
  readOnly: boolean
  installed: boolean
  theme: ThemePreference
}

export interface Command {
  id: string
  group: CommandGroup
  label: string
  icon: LucideIcon
  /** Extra words that find the command ("pdf" finds "Rapoarte"). */
  keywords?: string
  hint?: string | ((ctx: CommandContext) => string | undefined)
  visible?: (ctx: CommandContext) => boolean
  /**
   * Destination. With `search` and no `to`, the params are merged into the current page (opens a dialog host:
   * `?entry=new`, `?install=1`).
   */
  to?: AppPath
  search?: Record<string, unknown>
  /** Anything that is not navigation. */
  run?: (ctx: CommandContext) => void
}
