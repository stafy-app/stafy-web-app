import type { ReactNode } from 'react'

type Tone = 'neutral' | 'primary' | 'success' | 'warning' | 'error'

const TONE: Record<Tone, string> = {
  neutral: 'bg-surface-2 text-ink-soft',
  primary: 'bg-primary-soft text-primary-text',
  success: 'bg-success/13 text-success',
  warning: 'bg-warning/14 text-warning-text',
  error: 'bg-error/12 text-error',
}

interface SoftTagProps {
  tone?: Tone
  title?: string
  children: ReactNode
}

/** A property of a thing (Manager, Fără tarif, Luna curentă): small quiet rectangle. */
export function SoftTag({ tone = 'neutral', title, children }: SoftTagProps) {
  return (
    <span
      title={title}
      className={`inline-flex h-5.5 shrink-0 items-center gap-[5px] whitespace-nowrap rounded-md px-2 text-xs font-semibold ${TONE[tone]}`}
    >
      {children}
    </span>
  )
}
