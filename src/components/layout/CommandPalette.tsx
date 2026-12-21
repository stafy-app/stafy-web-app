import '@stafy/components/layout/layout.css'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronRight, Search } from 'lucide-react'
import { useNavigate, useRouterState } from '@tanstack/react-router'
import { useProfile } from '@stafy/hooks/useProfile'
import { useMySubscription } from '@stafy/features/subscription/hooks/useSubscription'
import { useTheme } from '@stafy/hooks/useTheme'
import { useTeamMembers } from '@stafy/features/team/hooks/useTeamMembers'
import { useInstall } from '@stafy/features/pwa-install/installEnv'
import { Avatar } from '@stafy/components/ui/Avatar'
import { Empty } from '@stafy/components/ui/Empty'
import { getCurrentPeriod } from '@stafy/utils/period'
import { getFullName } from '@stafy/utils/initials'
import { isCompanyManager } from '@stafy/utils/companyRole'
import { workspaceOf } from '@stafy/utils/workspaceMode'
import type { Command, CommandContext, CommandGroup } from '@stafy/lib/commands'
import { DASHBOARD_COMMANDS } from '@stafy/features/dashboard/commands'
import { TEAM_COMMANDS } from '@stafy/features/team/commands'
import { REPORTS_COMMANDS } from '@stafy/features/reports/commands'
import { AUDIT_COMMANDS } from '@stafy/features/audit/commands'
import { SETTINGS_COMMANDS } from '@stafy/features/settings/commands'
import { PERSONAL_COMMANDS } from '@stafy/features/personal-workspace/commands'
import { INSTALL_COMMANDS } from '@stafy/features/pwa-install/commands'
import { TOUR_COMMANDS } from '@stafy/features/tour/commands'
import { SHELL_COMMANDS } from '@stafy/components/layout/shellCommands'
import { closePalette, PALETTE_KEY, togglePalette, usePaletteOpen } from '@stafy/components/layout/paletteStore'

const COMMANDS: Command[] = [
  ...DASHBOARD_COMMANDS,
  ...TEAM_COMMANDS,
  ...REPORTS_COMMANDS,
  ...AUDIT_COMMANDS,
  ...PERSONAL_COMMANDS,
  ...SETTINGS_COMMANDS,
  ...SHELL_COMMANDS,
  ...INSTALL_COMMANDS,
  ...TOUR_COMMANDS,
]
const GROUPS: CommandGroup[] = ['Pagini', 'Acțiuni', 'Ajutor']

/** Lower case, no diacritics: "echipa" finds "Echipă". */
const fold = (x: string) => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

interface Row {
  key: string
  group: string
  label: string
  sub?: string
  hint?: string
  icon?: Command['icon']
  person?: { first?: string | null; last?: string | null }
  run: () => void
}

function Highlight({ text, query }: { text: string; query: string }) {
  const i = query ? fold(text).indexOf(query) : -1
  if (i < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <span className="font-bold text-ink">{text.slice(i, i + query.length)}</span>
      {text.slice(i + query.length)}
    </>
  )
}

/** Ctrl/⌘ K: pages, actions, help and (company shell) people. Each feature declares its own commands in `commands.ts`. */
export function CommandPalette() {
  const open = usePaletteOpen()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key?.toLowerCase() === 'k') {
        e.preventDefault()
        togglePalette()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  // Mounted only while open: the query and selection start fresh every time.
  return open ? <PaletteDialog /> : null
}

function PaletteDialog() {
  const navigate = useNavigate()
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const { data: profile } = useProfile()
  const subscription = useMySubscription().data
  const { installed } = useInstall()
  const { preference } = useTheme()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)

  const canSwitch = isCompanyManager(profile?.role) || profile?.role === 'admin'
  const ctx: CommandContext = {
    workspace: profile?.role === 'employee' ? 'personal' : workspaceOf(pathname),
    canSwitch,
    readOnly: subscription?.restriction === 'read_only' || subscription?.plan_status === 'read_only',
    installed,
    theme: preference,
  }

  const period = getCurrentPeriod()
  const members = useTeamMembers(period.year, period.month, ctx.workspace === 'company' && isCompanyManager(profile?.role)).data?.data

  const q = fold(query.trim())

  const rows = useMemo(() => {
    const run = (cmd: Command) => () => {
      closePalette()
      if (cmd.to || cmd.search) {
        void navigate({
          to: cmd.to ?? '.',
          search: cmd.to ? cmd.search : (prev: Record<string, unknown>) => ({ ...prev, ...cmd.search }),
        } as never)
      }
      cmd.run?.(ctx)
    }
    const visible = COMMANDS.filter((c) => c.visible?.(ctx) ?? true)
    const toRow = (c: Command): Row => ({
      key: c.id,
      group: c.group,
      label: c.label,
      icon: c.icon,
      hint: typeof c.hint === 'function' ? c.hint(ctx) : c.hint,
      run: run(c),
    })
    const found = (c: Command) => !q || fold(`${c.label} ${c.keywords ?? ''}`).includes(q)
    const base = visible.filter(found).map(toRow)
    // People only show while searching: an empty palette stays a short list of pages and actions.
    const people: Row[] = q
      ? (members ?? [])
          .filter((m) => fold(`${getFullName(m.user)} ${m.user.email ?? ''}`).includes(q))
          .slice(0, 6)
          .map((m) => ({
            key: `person-${m.user.id}`,
            group: 'Echipă',
            label: getFullName(m.user),
            sub: m.user.email ?? undefined,
            person: { first: m.user.first_name, last: m.user.last_name },
            run: () => {
              closePalette()
              void navigate({ to: '/team/$employeeId', params: { employeeId: String(m.user.id) } })
            },
          }))
      : []
    const order = [...GROUPS.slice(0, 1), ...(people.length ? ['Echipă'] : []), ...GROUPS.slice(1)]
    const all = [...base, ...people]
    return order.flatMap((g) => all.filter((r) => r.group === g))
    // ctx is rebuilt each render from the same inputs below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, members, ctx.workspace, ctx.canSwitch, ctx.readOnly, ctx.installed, ctx.theme, navigate])

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])
  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [selected])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelected((s) => Math.min(rows.length - 1, s + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelected((s) => Math.max(0, s - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      rows[selected]?.run()
    }
  }

  const groups = [...new Set(rows.map((r) => r.group))]

  return (
    <dialog
      ref={dialogRef}
      aria-label="Căutare și comenzi"
      onCancel={(e) => {
        e.preventDefault()
        closePalette()
      }}
      onClick={(e) => e.target === e.currentTarget && closePalette()}
      onKeyDown={onKeyDown}
      className="motion-safe:animate-[cmd-in_200ms_cubic-bezier(.32,.72,0,1)] m-auto mt-[12vh] flex max-h-[70vh] w-[calc(100%-2rem)] max-w-[560px] flex-col overflow-hidden rounded-2xl border border-line bg-surface p-0 text-ink shadow-float-lg backdrop:animate-[fade-in_160ms_ease-out] backdrop:bg-scrim backdrop:backdrop-blur-[3px]"
    >
      <div className="flex shrink-0 items-center gap-2.5 border-b border-line-soft px-3.5">
        <Search aria-hidden className="size-[18px] text-ink-muted" />
        <input
          autoFocus
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setSelected(0)
          }}
          placeholder={ctx.workspace === 'company' ? 'Caută o pagină, un angajat sau o acțiune…' : 'Caută o pagină sau o acțiune…'}
          aria-label="Caută"
          role="combobox"
          aria-expanded="true"
          aria-controls="command-list"
          aria-activedescendant={rows[selected] ? `cmd-${selected}` : undefined}
          className="h-[54px] min-w-0 flex-1 border-none bg-transparent text-base text-ink outline-none placeholder:text-ink-muted"
        />
        <kbd className="rounded-md px-1.5 py-0.5 text-[11px] font-semibold text-ink-muted shadow-[inset_0_0_0_1px_var(--color-line)]">Esc</kbd>
      </div>

      <div ref={listRef} id="command-list" role="listbox" className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1.5">
        {rows.length === 0 && <Empty compact text={`Nimic pentru „${query.trim()}”.`} />}
        {groups.map((group) => (
          <div key={group} role="group" aria-label={group} className="pb-1">
            <div className="px-2.5 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">{group}</div>
            {rows.map((row, i) => {
              if (row.group !== group) return null
              const on = i === selected
              const Icon = row.icon
              return (
                <button
                  key={row.key}
                  id={`cmd-${i}`}
                  type="button"
                  role="option"
                  aria-selected={on}
                  onMouseMove={() => selected !== i && setSelected(i)}
                  onClick={row.run}
                  className={`flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-[10px] px-2.5 py-1.5 text-left transition-colors duration-100 ${on ? 'bg-ink/[0.07]' : ''}`}
                >
                  {row.person ? (
                    <Avatar firstName={row.person.first} lastName={row.person.last} size={26} />
                  ) : (
                    Icon && (
                      <span className={`flex size-[26px] shrink-0 items-center justify-center rounded-lg bg-surface-2 ${on ? 'text-ink' : 'text-ink-soft'}`}>
                        <Icon aria-hidden className="size-[15px]" />
                      </span>
                    )
                  )}
                  <span className={`min-w-0 flex-1 truncate text-sm font-medium ${on ? 'text-ink' : 'text-ink-soft'}`}>
                    <Highlight text={row.label} query={q} />
                    {row.sub && <span className="font-normal text-ink-muted"> · {row.sub}</span>}
                  </span>
                  {row.hint && <span className="text-xs text-ink-muted">{row.hint}</span>}
                  {on && <ChevronRight aria-hidden className="size-[15px] text-ink-muted" />}
                </button>
              )
            })}
          </div>
        ))}
      </div>

      <div className="flex shrink-0 gap-3.5 border-t border-line-soft px-3.5 py-2 text-[11.5px] text-ink-muted">
        <span>↑ ↓ alegi</span>
        <span>↵ deschizi</span>
        <span className="ml-auto max-md:hidden">{PALETTE_KEY} oricând</span>
      </div>
    </dialog>
  )
}