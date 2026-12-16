import { Home } from 'lucide-react'
import type { Command } from '@stafy/lib/commands'

export const DASHBOARD_COMMANDS: Command[] = [
  { id: 'dashboard', group: 'Pagini', label: 'Acasă', icon: Home, keywords: 'dashboard companie', to: '/', visible: (c) => c.workspace === 'company' },
]
