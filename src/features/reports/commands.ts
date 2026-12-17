import { Download, FileText } from 'lucide-react'
import type { Command } from '@stafy/lib/commands'

const company: Command['visible'] = (c) => c.workspace === 'company'

export const REPORTS_COMMANDS: Command[] = [
  { id: 'reports', group: 'Pagini', label: 'Rapoarte', icon: FileText, keywords: 'pdf salarii', to: '/reports', visible: company },
  { id: 'report-pdf', group: 'Acțiuni', label: 'Descarcă un raport PDF', icon: Download, keywords: 'salarii luna', to: '/reports', visible: company },
]
