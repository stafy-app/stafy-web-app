import { useState, type ReactNode } from 'react'
import { BTN_DANGER } from '@stafy/features/settings/components/buttons'
import { InfoTip } from '@stafy/components/ui/InfoTip'
import { CARD } from '@stafy/components/ui/Card'

interface SettingsCardProps {
  title?: string
  tip?: string
  /** Footer bar (Renunță / Salvează). */
  footer?: ReactNode
  /** Danger styling for the delete zones. */
  danger?: boolean
  children: ReactNode
}

/** Settings card: airy body, optional titled header with an InfoTip, optional footer bar. */
export function SettingsCard({ title, tip, footer, danger, children }: SettingsCardProps) {
  return (
    <section className={`overflow-hidden rounded-2xl border bg-surface ${danger ? 'border-error/40' : 'border-line-soft'}`}>
      <div className="px-5 py-5 sm:px-7 sm:py-6">
        {title && (
          <h3 className={`m-0 mb-5 flex items-center gap-1.5 text-base font-semibold ${danger ? 'text-error' : 'text-ink'}`}>
            {title}
            {tip && <InfoTip size={14} text={tip} />}
          </h3>
        )}
        {children}
      </div>
      {footer && <div className="flex min-h-14 items-center justify-end gap-2 border-t border-line-soft bg-surface-2/40 px-5 py-3 sm:px-7">{footer}</div>}
    </section>
  )
}

interface SettingsRowProps {
  title: string
  tip?: string
  sub?: ReactNode
  action?: ReactNode
}

/** One row of a rows-card: title + muted line on the left, a button on the right. */
export function SettingsRow({ title, tip, sub, action }: SettingsRowProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-7 sm:py-5">
      <div className="min-w-0">
        <div className="flex items-center gap-1.5 text-sm font-semibold text-ink">
          {title}
          {tip && <InfoTip size={14} text={tip} />}
        </div>
        {sub && <div className="mt-1 text-[13px] text-ink-muted">{sub}</div>}
      </div>
      {action}
    </div>
  )
}

/** Card that stacks SettingsRow children with dividers. */
export function SettingsRows({ children }: { children: ReactNode }) {
  return <section className={`${CARD} divide-y divide-line-soft overflow-hidden`}>{children}</section>
}

interface DangerZoneProps {
  title: string
  tip?: string
  description: string
  label: string
  onConfirm: () => void
}

/** Danger zone: delete is enabled only after typing ȘTERGE, as in the prototype. */
export function DangerCard({ title, tip, description, label, onConfirm }: DangerZoneProps) {
  const [text, setText] = useState('')
  return (
    <SettingsCard
      danger
      title={title}
      tip={tip}
      footer={
        <>
          <span className="mr-auto text-[13px] text-ink-muted">
            Scrie <strong className="text-ink">ȘTERGE</strong> ca să confirmi.
          </span>
          <input
            aria-label={`Confirmare: ${label}`}
            placeholder="ȘTERGE"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="input h-8 w-[130px] border-transparent bg-surface-2 text-[13px]"
          />
          <button
            type="button"
            className={BTN_DANGER}
            disabled={text.trim().toUpperCase() !== 'ȘTERGE'}
            onClick={() => {
              setText('')
              onConfirm()
            }}
          >
            {label}
          </button>
        </>
      }
    >
      <p className="m-0 -mt-2 text-[13px] text-ink-muted">{description}</p>
    </SettingsCard>
  )
}
