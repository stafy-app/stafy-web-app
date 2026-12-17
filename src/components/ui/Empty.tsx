import { Search } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

interface EmptyProps {
  icon?: LucideIcon
  text: string
  sub?: string
  action?: ReactNode
  /** Smaller, for short lists such as search results and pickers. */
  compact?: boolean
}

/** The one empty state: faint icon in a circle, a sentence, optionally a second line and an action. */
export function Empty({ icon: Icon = Search, text, sub, action, compact }: EmptyProps) {
  return (
    <div
      role="status"
      className={`flex flex-col items-center text-center ${compact ? 'gap-1.5 px-3 py-4' : 'gap-2 px-4 py-7'}`}
    >
      <span
        aria-hidden="true"
        className={`mb-0.5 flex items-center justify-center rounded-full bg-surface-2 text-ink-muted ${compact ? 'size-[30px]' : 'size-9'}`}
      >
        <Icon className={compact ? 'size-3.5' : 'size-4'} />
      </span>
      <div className={`max-w-80 font-semibold leading-snug text-ink-soft ${compact ? 'text-[13px]' : 'text-sm'}`}>
        {text}
      </div>
      {sub && <div className="max-w-80 text-[13px] leading-snug text-ink-muted">{sub}</div>}
      {action && <div className="mt-1.5">{action}</div>}
    </div>
  )
}
