import { ArrowDown, ArrowUp } from 'lucide-react'
import type { ReactNode } from 'react'

interface DeltaTagProps {
  up: boolean
  title?: string
  children: ReactNode
}

/** A change in a figure (↑ 12%): green pill when up, red when down. */
export function DeltaTag({ up, title, children }: DeltaTagProps) {
  const Arrow = up ? ArrowUp : ArrowDown
  return (
    <span
      title={title}
      className={`inline-flex h-5.5 items-center gap-1 whitespace-nowrap rounded-full px-2 text-xs font-bold tabular-nums ${
        up ? 'bg-success/12 text-success' : 'bg-error/12 text-error'
      }`}
    >
      <Arrow aria-hidden="true" className="size-3" />
      {children}
    </span>
  )
}
