import type { ReactNode } from 'react'

type Tone = 'success' | 'warning' | 'error' | 'info' | 'primary' | 'neutral'

const DOT: Record<Tone, string> = {
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-error',
  info: 'bg-info',
  primary: 'bg-primary',
  neutral: 'bg-ink-muted',
}

// A soft ring expands from the dot and fades out.
const PULSE =
  'after:absolute after:inset-0 after:rounded-[inherit] after:bg-inherit after:content-[""] after:animate-[dot-pulse_2.8s_ease-out_600ms_infinite] motion-reduce:after:hidden'

interface StatusDotProps {
  tone?: Tone
  pulse?: boolean
  children: ReactNode
}

/** State of a thing (active, pending, expired): coloured dot + text, no background. */
export function StatusDot({ tone = 'neutral', pulse, children }: StatusDotProps) {
  return (
    <span className="inline-flex items-center gap-[7px] text-[13px] text-ink-soft">
      <span
        aria-hidden="true"
        className={`relative size-[7px] shrink-0 rounded-full ${DOT[tone]} ${pulse ? PULSE : ''}`}
      />
      {children}
    </span>
  )
}
