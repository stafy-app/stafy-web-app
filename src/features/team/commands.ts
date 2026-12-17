import { Mail, Plus, Users } from 'lucide-react'
import type { Command } from '@stafy/lib/commands'

const company: Command['visible'] = (c) => c.workspace === 'company'

export const TEAM_COMMANDS: Command[] = [
  { id: 'team', group: 'Pagini', label: 'Echipă', icon: Users, keywords: 'angajati oameni', to: '/team', visible: company },
  { id: 'invitations', group: 'Pagini', label: 'Invitații', icon: Mail, hint: 'Echipă', to: '/invitations', visible: company },
  {
    id: 'invite',
    group: 'Acțiuni',
    label: 'Invită un angajat',
    icon: Plus,
    keywords: 'invitatie adauga angajat',
    to: '/team',
    search: { invite: 1 },
    visible: (c) => c.workspace === 'company' && !c.readOnly,
  },
]
