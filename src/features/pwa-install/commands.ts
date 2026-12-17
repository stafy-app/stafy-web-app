import { Download } from 'lucide-react'
import type { Command } from '@stafy/lib/commands'

export const INSTALL_COMMANDS: Command[] = [
  { id: 'install', group: 'Acțiuni', label: 'Instalează aplicația', icon: Download, keywords: 'pwa ecran principal', search: { install: 1 }, visible: (c) => !c.installed },
]
