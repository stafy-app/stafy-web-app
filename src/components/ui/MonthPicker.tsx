import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useMediaQuery } from '@stafy/hooks/useMediaQuery'
import { getAdjacentPeriod } from '@stafy/utils/period'
import type { Period } from '@stafy/utils/period'
import { Sheet } from './Sheet'

interface MonthPickerProps {
  value: Period
  onChange: (period: Period) => void
  /** Latest selectable month (normally the current one); later months are disabled. */
  max: Period
  /** Hours per month keyed "YYYY-MM"; when given, each month in the grid shows its total. */
  hours?: Record<string, number>
  /** Full width, centred (phone page header). Otherwise compact (desktop toolbar). */
  block?: boolean
  /** With `block`: a line under the month saying "Luna curentă" or a link back to it. */
  showCurrent?: boolean
  /** Which edge the desktop panel aligns to. */
  align?: 'left' | 'right'
}

const monthKey = (p: Period) => `${p.year}-${String(p.month).padStart(2, '0')}`
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const LONG = new Intl.DateTimeFormat('ro-RO', { month: 'long', year: 'numeric' })
const SHORT = new Intl.DateTimeFormat('ro-RO', { month: 'short' })
const monthLabel = (p: Period) => cap(LONG.format(new Date(p.year, p.month - 1, 1)))
const fmtHours = (h: number) => `${Math.round(h * 10) / 10}h`

const ROUND_BTN =
  'flex shrink-0 items-center justify-center rounded-full bg-surface-2 text-ink-soft transition-opacity hover:bg-line-soft disabled:pointer-events-none disabled:opacity-35'

/** The one month selector: ‹ Month › with arrows; tapping the name opens a year grid (panel on desktop, Sheet on phone). */
export function MonthPicker({ value, onChange, max, hours, block, showCurrent, align = 'left' }: MonthPickerProps) {
  const phone = useMediaQuery('(max-width: 767px)')
  const [open, setOpen] = useState(false)
  const [year, setYear] = useState(value.year)
  const rootRef = useRef<HTMLDivElement>(null)

  const atMax = monthKey(value) >= monthKey(max)
  const size = block ? 'size-9' : 'size-8'

  useEffect(() => {
    if (!open || phone) return
    const onDown = (e: MouseEvent) => !rootRef.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, phone])

  const toggle = () => {
    setYear(value.year)
    setOpen((o) => !o)
  }

  const grid = (
    <>
      <div className="mb-2.5 flex items-center justify-between">
        <button type="button" aria-label="Anul anterior" onClick={() => setYear(year - 1)} className={`${ROUND_BTN} size-8`}>
          <ChevronLeft aria-hidden="true" className="size-4" />
        </button>
        <span className="text-[15px] font-bold tabular-nums">{year}</span>
        <button
          type="button"
          aria-label="Anul următor"
          disabled={year >= max.year}
          onClick={() => setYear(year + 1)}
          className={`${ROUND_BTN} size-8`}
        >
          <ChevronRight aria-hidden="true" className="size-4" />
        </button>
      </div>
      <div className={`grid grid-cols-3 ${phone ? 'gap-2' : 'gap-1'}`}>
        {Array.from({ length: 12 }, (_, i) => {
          const p = { year, month: i + 1 }
          const k = monthKey(p)
          const future = k > monthKey(max)
          const selected = k === monthKey(value)
          const total = hours?.[k]
          return (
            <button
              key={k}
              type="button"
              disabled={future}
              aria-current={selected ? 'true' : undefined}
              onClick={() => {
                onChange(p)
                setOpen(false)
              }}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl text-sm font-semibold transition-colors disabled:pointer-events-none disabled:text-line ${
                phone ? 'h-15' : 'h-13'
              } ${selected ? 'bg-primary-soft text-primary-text' : `text-ink hover:bg-surface-2 ${phone ? 'bg-surface-2' : ''}`}`}
            >
              {cap(SHORT.format(new Date(year, i, 1)))}
              {hours && !future && (
                <span className={`text-[11px] font-normal tabular-nums ${selected ? 'text-primary-text' : 'text-ink-muted'}`}>
                  {total ? fmtHours(total) : '—'}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </>
  )

  return (
    <div ref={rootRef} className={`relative flex items-center ${block ? 'w-full gap-2.5' : 'gap-1'}`}>
      <button type="button" aria-label="Luna anterioară" onClick={() => onChange(getAdjacentPeriod(value, -1))} className={`${ROUND_BTN} ${size}`}>
        <ChevronLeft aria-hidden="true" className="size-4" />
      </button>

      <div className={`flex min-w-0 flex-col items-center ${block ? 'flex-1' : ''}`}>
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={toggle}
          className={`inline-flex items-center justify-center gap-1.5 rounded-[10px] px-2.5 hover:bg-surface-2 ${size.replace('size', 'h')} ${open ? 'bg-surface-2' : ''}`}
        >
          <span className={`whitespace-nowrap font-bold tracking-tight ${block ? 'text-base' : 'text-lg'}`}>{monthLabel(value)}</span>
          <ChevronDown aria-hidden="true" className="size-3.5 text-ink-muted" />
        </button>
        {block && showCurrent && (
          <div className="flex h-[18px] items-center text-xs">
            {atMax ? (
              <span className="font-medium text-ink-muted">Luna curentă</span>
            ) : (
              <button type="button" onClick={() => onChange(max)} className="font-semibold text-primary-text">
                Înapoi la luna curentă
              </button>
            )}
          </div>
        )}
      </div>

      <button
        type="button"
        aria-label="Luna următoare"
        disabled={atMax}
        onClick={() => onChange(getAdjacentPeriod(value, 1))}
        className={`${ROUND_BTN} ${size}`}
      >
        <ChevronRight aria-hidden="true" className="size-4" />
      </button>

      {!phone && open && (
        <div
          role="dialog"
          aria-label="Alege luna"
          className={`frosted absolute top-full z-20 mt-2 w-75 animate-[fade-in_160ms_ease-out] rounded-[14px] border border-line-soft p-3 shadow-float ${
            align === 'right' ? 'right-0' : block ? 'left-1/2 -translate-x-1/2' : 'left-0'
          }`}
        >
          {grid}
        </div>
      )}
      {phone && (
        <Sheet open={open} onClose={() => setOpen(false)} title="Alege luna">
          {grid}
        </Sheet>
      )}
    </div>
  )
}
