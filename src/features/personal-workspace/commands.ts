import { Clock, History, Home, Plus, Tags } from 'lucide-react'
import type { Command } from '@stafy/lib/commands'
import { flashTimerBar } from '@stafy/features/personal-workspace/utils/timer'

const personal: Command['visible'] = (c) => c.workspace === 'personal'

export const PERSONAL_COMMANDS: Command[] = [
  { id: 'me-home', group: 'Pagini', label: 'Acasă', icon: Home, keywords: 'personal pontaje', to: '/me', visible: personal },
  { id: 'me-rates', group: 'Pagini', label: 'Tarife', icon: Tags, keywords: 'tarif ora', to: '/me/rates', visible: personal },
  { id: 'me-history', group: 'Pagini', label: 'Istoric', icon: History, keywords: 'pontaje luna', to: '/me/history', visible: personal },
  {
    id: 'new-entry',
    group: 'Acțiuni',
    label: 'Pontaj nou',
    icon: Plus,
    keywords: 'adauga ore',
    hint: 'N',
    search: { entry: 'new' },
    visible: personal,
  },
  {
    id: 'timer',
    group: 'Acțiuni',
    label: 'Cronometru',
    icon: Clock,
    keywords: 'start stop timer',
    hint: 'Start / Stop',
    to: '/me',
    run: () => flashTimerBar(),
    visible: personal,
  },
]
