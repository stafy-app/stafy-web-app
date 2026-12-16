import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { ICONS, type IconName } from '@stafy/lib/icons'
import { useTheme } from '@stafy/hooks/useTheme'
import { useAuth } from '@stafy/hooks/useAuth'
import { useProfile } from '@stafy/hooks/useProfile'
import { getFullName, getInitials } from '@stafy/utils/initials'
import type { ThemePreference } from '@stafy/lib/theme'
import { startTour } from '@stafy/features/tour/tourStore'
import type { WorkspaceMode } from '@stafy/utils/workspaceMode'

const THEMES: { value: ThemePreference; label: string; icon: IconName }[] = [
  { value: 'light', label: 'Luminos', icon: 'sun' },
  { value: 'dark', label: 'Întunecat', icon: 'moon' },
  { value: 'system', label: 'Sistem', icon: 'monitor' },
]

const ITEM =
  'flex h-8 w-full cursor-pointer items-center gap-2.5 rounded-[7px] px-2.5 text-[13px] font-medium text-ink no-underline transition-colors hover:bg-ink/[0.07]'

const { building: Building, chevronsUpDown: ChevronsUpDown, home: Home, logout: LogOut, settings: Settings, shield: Shield } = ICONS

function Item({ icon, children, onClick }: { icon: ReactNode; children: ReactNode; onClick?: () => void }) {
  return (
    <button type="button" role="menuitem" onClick={onClick} className={ITEM}>
      <span className="text-ink-soft">{icon}</span>
      <span className="flex-1 truncate text-left">{children}</span>
    </button>
  )
}

/** Account row at the bottom of the sidebar; opens the glass menu (settings, workspace, admin, theme, sign-out). */
export function UserMenu({
  collapsed,
  mode,
  canSwitch,
  onMode,
}: {
  collapsed: boolean
  mode: WorkspaceMode
  canSwitch: boolean
  onMode: (mode: WorkspaceMode) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const { logout } = useAuth()
  const { data: profile } = useProfile()
  const { preference, setPreference } = useTheme()

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const fullName = profile ? getFullName(profile) : 'Se încarcă...'
  const roleLabel = profile?.role === 'employee' ? 'Angajat' : profile?.role === 'admin' ? 'Admin platformă' : 'Manager'
  const settingsTo = mode === 'personal' ? '/me/profile' : '/settings'

  return (
    <div ref={ref} className="relative border-t border-line-soft pt-2.5">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        title={collapsed ? fullName : undefined}
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full cursor-pointer items-center gap-2.5 rounded-[10px] py-1.5 text-left text-ink transition-colors duration-150 hover:bg-ink/[0.07] aria-expanded:bg-ink/[0.09] ${
          collapsed ? 'justify-center px-0' : 'px-2'
        }`}
      >
        <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary-soft text-[12px] font-bold text-primary-text">
          {getInitials(profile?.first_name, profile?.last_name)}
        </span>
        {!collapsed && (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-semibold">{fullName}</span>
              <span className="block truncate text-[11px] text-ink-muted">{roleLabel}</span>
            </span>
            <ChevronsUpDown aria-hidden className="h-3.5 w-3.5 flex-shrink-0 text-ink-muted" />
          </>
        )}
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Contul tău"
          className={`frosted shadow-float-lg absolute z-40 animate-[menu-in_160ms_var(--ease-out)] rounded-[10px] p-1 motion-reduce:animate-none ${
            collapsed ? 'bottom-0 left-[calc(100%+10px)] w-[248px]' : 'inset-x-0 bottom-[calc(100%+8px)]'
          }`}
        >
          <div className="truncate px-2.5 py-1.5 text-[12px] text-ink-muted">
            {profile?.email}
          </div>
          <Link to={settingsTo} role="menuitem" onClick={() => setOpen(false)} className={ITEM}>
            <Settings className="h-4 w-4 text-ink-soft" />
            Setări
          </Link>
          {canSwitch && (
            <Item
              icon={mode === 'personal' ? <Building className="h-4 w-4" /> : <Home className="h-4 w-4" />}
              onClick={() => {
                setOpen(false)
                onMode(mode === 'personal' ? 'company' : 'personal')
              }}
            >
              {mode === 'personal' ? 'Treci la Companie' : 'Spațiul personal'}
            </Item>
          )}
          {profile?.role === 'admin' && (
            <Link to="/admin" role="menuitem" onClick={() => setOpen(false)} className={ITEM}>
              <Shield className="h-4 w-4 text-ink-soft" />
              Admin
            </Link>
          )}
          <Item
            icon={<ICONS.compass className="h-4 w-4" />}
            onClick={() => {
              setOpen(false)
              startTour(mode === 'personal' ? 'personal' : 'company')
            }}
          >
            Tur ghidat
          </Item>
          <div aria-hidden className="mx-1.5 my-1 h-px bg-line-soft" />
          <div role="radiogroup" aria-label="Temă" className="flex h-9 items-center gap-2 pl-2.5 pr-1.5">
            <span className="flex-1 text-[13px] font-medium text-ink">Temă</span>
            {THEMES.map((t) => {
              const Icon = ICONS[t.icon]
              const on = preference === t.value
              return (
                <button
                  key={t.value}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  aria-label={t.label}
                  title={t.label}
                  onClick={(e) => {
                    const r = e.currentTarget.getBoundingClientRect()
                    setPreference(t.value, { x: r.left + r.width / 2, y: r.top + r.height / 2 })
                  }}
                  className={`flex h-6 w-7 cursor-pointer items-center justify-center rounded-md transition-colors ${
                    on ? 'bg-ink/10 text-ink' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              )
            })}
          </div>
          <Item icon={<LogOut className="h-4 w-4" />} onClick={() => logout()}>
            Deconectează-te
          </Item>
        </div>
      )}
    </div>
  )
}
