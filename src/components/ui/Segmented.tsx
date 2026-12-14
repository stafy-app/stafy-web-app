import { onTablistKeyDown } from './useTablistKeys'

export interface SegmentedOption<T extends string> {
  value: T
  label: string
}

interface SegmentedProps<T extends string> {
  value: T
  onChange: (value: T) => void
  options: SegmentedOption<T>[]
  /** Accessible name of the group, e.g. "Perioadă". */
  label: string
  /** Stretch to the full width and share it equally. */
  full?: boolean
}

/** Switches HOW one card is viewed (metric, period, device) — not sections of a page (use Tabs for that). */
export function Segmented<T extends string>({ value, onChange, options, label, full }: SegmentedProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={onTablistKeyDown}
      className={`gap-0.5 rounded-[10px] bg-ink/6 p-[3px] ${full ? 'flex w-full' : 'inline-flex'}`}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(option.value)}
            className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-[7px] px-3 text-[12.5px] font-semibold transition-[background-color,color,box-shadow] duration-200 ${
              full ? 'min-h-8 flex-1' : 'min-h-7'
            } ${active ? 'bg-raised text-ink shadow-seg ring-1 ring-ink/8' : 'text-ink-muted hover:text-ink'}`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
