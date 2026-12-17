import type { ReactNode } from 'react'
import { InfoTip } from '@stafy/components/ui/InfoTip'

export const INPUT = 'input h-10 w-full border-transparent bg-surface-2 text-sm transition-[background-color,box-shadow] duration-150 hover:bg-[color-mix(in_srgb,var(--color-surface-2)_80%,var(--color-ink)_8%)] motion-reduce:transition-none'

interface FieldProps {
  id: string
  label: string
  tip?: string
  full?: boolean
  /** Small controls on the right of the label row (quick picks such as "Azi / Ieri"). */
  extra?: ReactNode
  children: ReactNode
}

export function Field({ id, label, tip, full, extra, children }: FieldProps) {
  return (
    <div className={full ? 'sm:col-span-2' : ''}>
      <label htmlFor={id} className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
        {label}
        {tip && <InfoTip size={13} text={tip} />}
        {extra && <span className="ml-auto flex gap-2">{extra}</span>}
      </label>
      {children}
    </div>
  )
}
