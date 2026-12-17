import { History } from 'lucide-react'
import type { Command } from '@stafy/lib/commands'

export const AUDIT_COMMANDS: Command[] = [
  { id: 'audit', group: 'Pagini', label: 'Audit', icon: History, keywords: 'jurnal istoric modificari', to: '/audit', visible: (c) => c.workspace === 'company' },
]
