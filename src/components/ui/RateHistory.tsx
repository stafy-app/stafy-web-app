import { money2 } from '@stafy/utils/format'

/** Current rate followed by the earlier ones, newest first. */
export function RateHistory({ current, previous }: { current: string; previous?: string[] }) {
  const values = [current, ...(previous ?? [])]
  return (
    <div>
      <div className="mb-1 text-xs font-semibold text-ink-soft">Tarife anterioare</div>
      <ul className="m-0 list-none p-0 text-sm">
        {values.map((h, i) => (
          <li key={i} className="flex justify-between border-t border-line-soft py-2 first:border-t-0">
            <span className="text-ink-soft">{i === 0 ? 'Actual' : `Înainte (${i})`}</span>
            <span className="font-semibold tabular-nums">{money2.format(Number(h))} RON/h</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
