import { Monitor, Moon, Settings, Sun, User } from 'lucide-react'
import type { Command, CommandContext } from '@stafy/lib/commands'
import { setThemePreference, type ThemePreference } from '@stafy/lib/theme'

const THEMES: { value: ThemePreference; label: string; icon: Command['icon']; keywords: string }[] = [
  { value: 'light', label: 'Temă: luminoasă', icon: Sun, keywords: 'zi alba light' },
  { value: 'dark', label: 'Temă: întunecată', icon: Moon, keywords: 'noapte neagra dark' },
  { value: 'system', label: 'Temă: automată (sistem)', icon: Monitor, keywords: 'auto sistem system' },
]

export const SETTINGS_COMMANDS: Command[] = [
  { id: 'settings', group: 'Pagini', label: 'Setări', icon: Settings, keywords: 'cont companie abonament activitati securitate', to: '/settings', visible: (c) => c.workspace === 'company' },
  { id: 'settings-personal', group: 'Pagini', label: 'Setări', icon: User, keywords: 'profil cont securitate', to: '/me/profile', visible: (c) => c.workspace === 'personal' },
  ...THEMES.map(
    ({ value, label, icon, keywords }): Command => ({
      id: `theme-${value}`,
      group: 'Acțiuni',
      label,
      icon,
      keywords: `tema ${keywords}`,
      hint: (ctx: CommandContext) => (ctx.theme === value ? 'Activă' : undefined),
      run: () => setThemePreference(value),
    }),
  ),
]
