import { Compass } from 'lucide-react'
import type { Command } from '@stafy/lib/commands'
import { startTour } from '@stafy/features/tour/tourStore'

export const TOUR_COMMANDS: Command[] = [
  {
    id: 'tour',
    group: 'Ajutor',
    label: 'Tur ghidat',
    icon: Compass,
    keywords: 'ajutor invata ghid',
    run: (c) => startTour(c.workspace === 'personal' ? 'personal' : 'company'),
  },
]
