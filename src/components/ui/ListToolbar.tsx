import type { ReactNode } from 'react'
import { ICONS } from '@stafy/lib/icons'

interface ListToolbarProps {
  search: string
  onSearch: (value: string) => void
  placeholder: string
  /** The tab's filter select. */
  filter: ReactNode
  /** "4 angajați" */
  count: string
  /** Shown only while a filter or the search is active. */
  onReset?: () => void
}

/** One card row: search, the tab's filter, a reset link and the result count. */
export function ListToolbar({ search, onSearch, placeholder, filter, count, onReset }: ListToolbarProps) {
  return (
    <div className="flex flex-col gap-2 border-b border-line-soft p-3 md:flex-row md:items-center">
      <label className="relative flex items-center md:w-[260px]">
        <ICONS.search aria-hidden="true" className="pointer-events-none absolute left-2.5 z-10 size-3.5 text-ink-muted" />
        <input
          type="search"
          aria-label={placeholder}
          placeholder={placeholder}
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          className="input input-sm h-8 w-full rounded-[10px] border-transparent bg-surface-2 pl-[30px] text-[13px] font-medium"
        />
      </label>
      {filter}
      <div className="flex items-center justify-between gap-2 text-xs text-ink-muted tabular-nums md:ml-auto md:text-[13px]">
        {onReset && (
          <button type="button" onClick={onReset} className="font-semibold text-ink-soft hover:text-ink md:order-first md:text-ink-muted">
            Resetează
          </button>
        )}
        <span className="ml-auto md:ml-0 md:pr-1.5">{count}</span>
      </div>
    </div>
  )
}
