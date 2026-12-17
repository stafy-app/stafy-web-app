import { Building2, Home } from 'lucide-react'
import type { Command } from '@stafy/lib/commands'

export const SHELL_COMMANDS: Command[] = [
  { id: 'to-personal', group: 'Acțiuni', label: 'Treci la Personal', icon: Home, keywords: 'spatiu personal', to: '/me', visible: (c) => c.canSwitch && c.workspace === 'company' },
  { id: 'to-company', group: 'Acțiuni', label: 'Treci la Companie', icon: Building2, keywords: 'spatiu companie', to: '/', visible: (c) => c.canSwitch && c.workspace === 'personal' },
]
