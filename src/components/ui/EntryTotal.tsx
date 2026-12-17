import { money2 } from '@stafy/utils/format'

interface EntryTotalProps {
  /** False when the interval is not valid: `problem` is shown in its place. */
  ok: boolean
  problem?: string
  total: number
  hours: number
  /** RON per hour; omit when `earlier` (priced by an older rate). */
  rate?: number
  overnight?: boolean
  /** The server prices it with the rate valid at that date, so no amount is shown. */
  earlier?: boolean
  /** The entry's amount before the correction; shown under the total once it changed. */
  before?: number
}

const pad = (n: number) => String(n).padStart(2, '0')

/** The pay estimate of an entry dialog: the amount in large type, duration and rate beside it. */
export function EntryTotal({ ok, problem, total, hours, rate, overnight, earlier, before }: EntryTotalProps) {
  const hh = Math.floor(hours)
  const mm = Math.round((hours - hh) * 60)
  const changed = before !== undefined && Math.abs(before - total) >= 0.005
  return (
    <div aria-live="polite" className={`col-span-full rounded-2xl px-4 py-4 ${ok ? 'bg-primary-soft' : 'bg-error/10 text-sm text-error'}`}>
      {ok ? (
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-ink-soft">Total brut</div>
            {earlier ? (
              <div className="mt-1 text-sm font-semibold text-ink">Se calculează cu tariful valabil la acea dată</div>
            ) : (
              <div className="truncate text-[34px] font-bold leading-none tracking-tight text-ink tabular-nums">
                {money2.format(total)} <span className="text-sm font-semibold text-ink-soft">RON</span>
              </div>
            )}
            {changed && !earlier && (
              <div className="mt-1.5 text-xs tabular-nums text-ink-soft">
                Înainte <span className="line-through">{money2.format(before)}</span>
                <span className={`ml-1.5 font-semibold ${total > before ? 'text-success' : 'text-error'}`}>
                  {total > before ? '+' : '−'}
                  {money2.format(Math.abs(total - before))}
                </span>
              </div>
            )}
          </div>
          <dl className="m-0 shrink-0 text-right text-[13px] tabular-nums text-ink-soft">
            <div className="flex justify-end gap-2">
              <dt>Durată</dt>
              <dd className="m-0 font-semibold text-ink">
                {hh}h {pad(mm)}m{overnight && ' (+1 zi)'}
              </dd>
            </div>
            {!earlier && rate !== undefined && (
              <div className="flex justify-end gap-2">
                <dt>Tarif</dt>
                <dd className="m-0 font-semibold text-ink">{rate} RON/h</dd>
              </div>
            )}
          </dl>
        </div>
      ) : (
        problem
      )}
    </div>
  )
}
