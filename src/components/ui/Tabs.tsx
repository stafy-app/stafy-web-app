import { useLayoutEffect, useRef } from 'react'
import { onTablistKeyDown } from './useTablistKeys'

export interface TabItem<T extends string> {
  value: T
  label: string
  /** Small count badge next to the label (e.g. number of rows in the tab). */
  count?: number
}

interface TabsProps<T extends string> {
  value: T
  onChange: (value: T) => void
  tabs: TabItem<T>[]
  label?: string
}

/** Underlined tabs that switch SECTIONS of a page; the line slides to the active tab. (To change how one card is viewed, use Segmented.) */
export function Tabs<T extends string>({ value, onChange, tabs, label }: TabsProps<T>) {
  const listRef = useRef<HTMLDivElement>(null)

  // The slide needs the active tab's position, so it is measured and handed to CSS through two variables.
  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const place = () => {
      const active = list.querySelector<HTMLElement>('[aria-selected="true"]')
      if (!active) return
      list.style.setProperty('--tab-x', `${active.offsetLeft}px`)
      list.style.setProperty('--tab-w', `${active.offsetWidth}px`)
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(list)
    return () => observer.disconnect()
  }, [value, tabs])

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={label}
      onKeyDown={onTablistKeyDown}
      className="relative flex gap-5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border-b border-line-soft [--tab-w:0px] [--tab-x:0px]"
    >
      {tabs.map((tab) => {
        const active = tab.value === value
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.value)}
            className={`inline-flex h-10 shrink-0 items-center gap-2 text-sm font-semibold whitespace-nowrap transition-colors duration-200 motion-reduce:transition-none hover:text-ink ${
              active ? 'text-ink' : 'text-ink-muted'
            }`}
          >
            {tab.label}
            {tab.count != null && (
              <span
                className={`rounded-full px-[7px] py-px text-xs font-semibold tabular-nums transition-colors duration-200 motion-reduce:transition-none ${
                  active ? 'bg-ink/9 text-ink-soft' : 'bg-surface-2 text-ink-muted'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        )
      })}
      <span
        aria-hidden="true"
        className="absolute bottom-0 left-(--tab-x) h-0.5 w-(--tab-w) rounded-full bg-ink transition-[left,width] duration-[280ms] ease-[var(--ease-out)] motion-reduce:transition-none"
      />
    </div>
  )
}
