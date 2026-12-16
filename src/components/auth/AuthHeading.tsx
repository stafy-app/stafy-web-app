import type { ReactNode } from 'react'

export function AuthHeading({ title, subtitle }: { title: string; subtitle?: ReactNode }) {
  return (
    <div className="animate-fade-slide-in mb-4">
      <h1 className="text-2xl font-bold leading-[1.2] tracking-[-0.025em] text-ink">{title}</h1>
      {subtitle && <p className="mt-1.5 text-[14.5px] leading-normal text-ink-muted">{subtitle}</p>}
    </div>
  )
}
