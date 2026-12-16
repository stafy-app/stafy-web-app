import { useState } from 'react'
import type { PayrollBonusOut } from '@stafy/api/generated/endpoints/index.schemas'

interface BonusSectionProps {
  bonus: PayrollBonusOut | null | undefined
  saving: boolean
  onSave: (amount: number, reason?: string) => void
  onClear: () => void
}

const QUICK = [100, 250, 500]

/** Bonus of the selected person and month. Saved explicitly: it is payroll data. Remount (key) per person+month. */
export function BonusSection({ bonus, saving, onSave, onClear }: BonusSectionProps) {
  const [amount, setAmount] = useState(bonus ? String(parseFloat(bonus.amount)) : '')
  const [reason, setReason] = useState(bonus?.reason ?? '')
  const value = parseFloat(amount)
  const valid = Number.isFinite(value) && value > 0
  const changed = !bonus || value !== parseFloat(bonus.amount) || reason.trim() !== (bonus.reason ?? '')

  return (
    <div className="flex flex-col gap-2">
      <div className="relative">
        <input
          type="number"
          min="0"
          step="50"
          inputMode="decimal"
          aria-label="Bonus în RON"
          placeholder="0"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="input h-10 w-full border-transparent bg-surface-2 pr-12 text-right text-base font-semibold tabular-nums"
        />
        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[13px] text-ink-muted">RON</span>
      </div>
      <div className="flex gap-1.5">
        {QUICK.map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setAmount(String(v))}
            className={`h-7 flex-1 rounded-[7px] text-xs font-semibold tabular-nums ${
              value === v ? 'bg-ink/12 text-ink' : 'bg-surface-2 text-ink-soft hover:text-ink'
            }`}
          >
            +{v}
          </button>
        ))}
      </div>
      <input
        aria-label="Motivul bonusului"
        placeholder="Motiv (opțional)"
        maxLength={60}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        className="input h-9 w-full border-transparent bg-surface-2 text-[13px]"
      />
      <div className="flex items-center justify-between gap-2">
        {bonus ? (
          <button type="button" onClick={onClear} className="text-xs font-medium text-error hover:underline">
            Șterge
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          disabled={!valid || !changed || saving}
          onClick={() => onSave(value, reason.trim() || undefined)}
          className="btn btn-sm"
        >
          {saving && <span className="loading loading-spinner loading-xs" />}
          Salvează bonus
        </button>
      </div>
    </div>
  )
}
