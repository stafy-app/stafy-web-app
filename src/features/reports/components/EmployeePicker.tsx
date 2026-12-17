import { ChevronDown, ChevronsUpDown, ChevronUp, Search } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { TeamMemberOut } from '@stafy/api/generated/endpoints/index.schemas'
import { Avatar } from '@stafy/components/ui/Avatar'
import { hoursFmt, money0 } from '@stafy/utils/format'
import { getFullName } from '@stafy/utils/initials'

interface EmployeePickerProps {
  members: TeamMemberOut[]
  selectedId: number | null
  onSelect: (id: number) => void
}

const nameOf = (m: TeamMemberOut) => getFullName(m.user)
const subOf = (m: TeamMemberOut) =>
  m.total_hours > 0 ? `${hoursFmt.format(m.total_hours)}h · ${money0.format(parseFloat(m.estimated_gross))} RON` : 'Nicio oră pontată'

/** Compact field (name + month hours and pay) with prev/next arrows and a searchable list. Scales to many people. */
export function EmployeePicker({ members, selectedId, onSelect }: EmployeePickerProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [hi, setHi] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const index = members.findIndex((m) => m.user.id === selectedId)
  const current = members[index]
  const q = query.trim().toLowerCase()
  const list = q ? members.filter((m) => nameOf(m).toLowerCase().split(' ').some((w) => w.startsWith(q))) : members

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => !rootRef.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  const toggle = () => {
    setQuery('')
    setHi(Math.max(index, 0))
    setOpen((o) => !o)
  }
  const pick = (id: number) => {
    onSelect(id)
    setOpen(false)
  }
  const step = (d: number) => onSelect(members[(index + d + members.length) % members.length].user.id!)
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHi((h) => Math.min(list.length - 1, h + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHi((h) => Math.max(0, h - 1))
    } else if (e.key === 'Enter' && list[hi]) {
      e.preventDefault()
      pick(list[hi].user.id!)
    } else if (e.key === 'Escape') setOpen(false)
  }

  if (!current) return null
  const arrow = 'flex h-[22px] w-[26px] items-center justify-center rounded-md text-ink-muted hover:bg-surface-2 hover:text-ink'

  return (
    <div ref={rootRef} className="relative">
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={toggle}
          aria-haspopup="listbox"
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-center gap-2.5 rounded-[10px] bg-surface-2 py-[7px] pr-2.5 pl-2 text-left"
        >
          <Avatar firstName={current.user.first_name} lastName={current.user.last_name} size={28} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-semibold text-ink">{nameOf(current)}</span>
            <span className="block truncate text-[11.5px] tabular-nums text-ink-muted">{subOf(current)}</span>
          </span>
          <ChevronsUpDown aria-hidden="true" className="size-[15px] text-ink-muted" />
        </button>
        <div className="flex flex-col">
          <button type="button" aria-label="Angajatul anterior" title="Anteriorul" onClick={() => step(-1)} className={arrow}>
            <ChevronUp className="size-3.5" />
          </button>
          <button type="button" aria-label="Angajatul următor" title="Următorul" onClick={() => step(1)} className={arrow}>
            <ChevronDown className="size-3.5" />
          </button>
        </div>
      </div>
      <div className="mt-1.5 text-xs text-ink-muted">
        {index + 1} din {members.length} {members.length === 1 ? 'angajat' : 'angajați'}
      </div>

      {open && (
        <div role="listbox" className="absolute top-[46px] right-0 left-0 z-20 overflow-hidden rounded-xl bg-surface shadow-float-lg ring-1 ring-line-soft">
          <label className="flex items-center gap-2 border-b border-line-soft px-3">
            <Search aria-hidden="true" className="size-3.5 text-ink-muted" />
            <input
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setHi(0)
              }}
              onKeyDown={onKey}
              placeholder="Caută angajat…"
              aria-label="Caută angajat"
              className="h-10 w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-muted"
            />
          </label>
          <ul className="m-0 max-h-64 list-none overflow-y-auto p-1">
            {list.map((m, i) => (
              <li key={m.user.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={m.user.id === selectedId}
                  onClick={() => pick(m.user.id!)}
                  onMouseEnter={() => setHi(i)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left ${i === hi ? 'bg-surface-2' : ''}`}
                >
                  <Avatar firstName={m.user.first_name} lastName={m.user.last_name} size={26} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold text-ink">{nameOf(m)}</span>
                    <span className="block truncate text-[11.5px] tabular-nums text-ink-muted">{subOf(m)}</span>
                  </span>
                </button>
              </li>
            ))}
            {list.length === 0 && <li className="px-3 py-3 text-[13px] text-ink-muted">Niciun angajat găsit.</li>}
          </ul>
        </div>
      )}
    </div>
  )
}
