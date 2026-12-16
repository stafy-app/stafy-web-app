import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import { Building2, MessageSquare, History, Home, Users, Download, Settings, Wallet, User, ChevronLeft, FileText, Search } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import logoMark from '@stafy/assets/stafy-icon.png'
import { useProfile } from '@stafy/hooks/useProfile'
import { UserMenu } from '@stafy/components/layout/UserMenu'
import { FeedbackSheet } from '@stafy/features/feedback/components/FeedbackSheet'
import { workspaceOf, type WorkspaceMode } from '@stafy/utils/workspaceMode'
import { openPalette, PALETTE_KEY } from '@stafy/components/layout/paletteStore'
import { isCompanyManager } from '@stafy/utils/companyRole'
import { SeasonHat } from '@stafy/features/seasonal/components/SeasonHat'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

const COMPANY_NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Acasă', icon: Home },
  { to: '/team', label: 'Echipă', icon: Users },
  { to: '/reports', label: 'Rapoarte', icon: Download },
  { to: '/audit', label: 'Audit', icon: FileText },
  { to: '/settings', label: 'Setări', icon: Settings },
]

const PERSONAL_NAV_ITEMS: NavItem[] = [
  { to: '/me', label: 'Acasă', icon: Home },
  { to: '/me/rates', label: 'Tarife', icon: Wallet },
  { to: '/me/history', label: 'Istoric', icon: History },
  { to: '/me/profile', label: 'Setări', icon: User },
]

const STORAGE_KEY = 'stafy.sidebar.collapsed'

// Segmented workspace switcher — manager-only, hidden when the rail is collapsed (the user menu
// still switches). Toggles the whole shell between company administration and the manager's own
// personal time-tracking (/me/*).
function WorkspaceSwitcher({ mode, onChange }: { mode: WorkspaceMode; onChange: (mode: WorkspaceMode) => void }) {
  const options = [
    { value: 'company', label: 'Companie', icon: Building2 },
    { value: 'personal', label: 'Personal', icon: User },
  ] as const
  return (
    <div data-tour="workspace" role="tablist" aria-label="Spațiu de lucru" className="relative mb-3.5 grid grid-cols-2 rounded-[10px] bg-ink/[0.06] p-[3px]">
      <span
        aria-hidden
        className={`absolute inset-y-[3px] left-[3px] w-[calc(50%-3px)] rounded-[7px] bg-raised shadow-seg ring-1 ring-ink/8 transition-transform duration-[260ms] ease-[var(--ease-out)] ${
          mode === 'personal' ? 'translate-x-full' : ''
        }`}
      />
      {options.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          role="tab"
          aria-selected={mode === value}
          onClick={() => mode !== value && onChange(value)}
          className={`relative z-10 flex h-[30px] items-center justify-center gap-1.5 rounded-[7px] text-[12.5px] font-semibold transition-[color,background-color] duration-200 ${
            mode === value ? 'cursor-default text-ink' : 'cursor-pointer text-ink-muted hover:bg-ink/9 hover:text-ink'
          }`}
        >
          <Icon className="h-3.5 w-3.5" />
          {label}
        </button>
      ))}
    </div>
  )
}

function isActivePath(itemTo: string, pathname: string) {
  if (itemTo === '/' || itemTo === '/me') return pathname === itemTo
  // Invitații is a tab of Echipă, not a nav item of its own.
  if (itemTo === '/team' && pathname === '/invitations') return true
  return pathname === itemTo || pathname.startsWith(`${itemTo}/`)
}

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(STORAGE_KEY) === '1')
  // A new key per opening remounts the sheet, so the form always starts empty.
  const [feedback, setFeedback] = useState({ key: 0, open: false })
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const navigate = useNavigate()
  const navRef = useRef<HTMLElement>(null)
  const pillRef = useRef<HTMLSpanElement>(null)

  const { data: profile } = useProfile()
  // Any company-level manager (owner or a second/coordinator manager) gets the
  // workspace switcher — both have their own personal time-tracking shell
  // alongside the company one, per docs/modules/personal-workspace.md.
  // A platform admin owns their personal company, so they get the switcher too.
  const isAdmin = profile?.role === 'admin'
  const showSwitcher = isCompanyManager(profile?.role) || isAdmin
  const isEmployee = profile?.role === 'employee'
  // Employees have no company shell: always the personal nav, no switcher.
  // (AppLayout already redirects them off any company route, so pathname here
  // is always /me* for employees; the switcher stays manager-only.)
  const effectiveMode: WorkspaceMode = isEmployee ? 'personal' : showSwitcher ? workspaceOf(pathname) : 'company'
  const navItems = effectiveMode === 'personal' ? PERSONAL_NAV_ITEMS : COMPANY_NAV_ITEMS

  const activeTo = navItems.find((item) => isActivePath(item.to, pathname))?.to

  // The pill is moved by writing its style directly (no state): it follows the active item's box, and
  // re-measures when that item resizes (collapsing the rail changes padding while it animates).
  useLayoutEffect(() => {
    const pill = pillRef.current
    const item = activeTo ? navRef.current?.querySelector<HTMLElement>(`[data-nav-to="${activeTo}"]`) : null
    if (!pill) return
    if (!item) {
      pill.style.opacity = '0'
      return
    }
    const place = () => {
      pill.style.top = `${item.offsetTop}px`
      pill.style.height = `${item.offsetHeight}px`
      pill.style.opacity = '1'
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(item)
    return () => observer.disconnect()
  }, [activeTo, collapsed, effectiveMode])

  function changeMode(next: WorkspaceMode) {
    navigate({ to: next === 'personal' ? '/me' : '/' })
  }

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, collapsed ? '1' : '0')
  }, [collapsed])

  return (
    <aside
      className={`sticky top-0 z-20 hidden h-screen flex-shrink-0 flex-col border-r border-line bg-surface py-5 transition-[width,padding] duration-[420ms] ease-[var(--ease-out)] md:flex ${
        collapsed ? 'w-[72px] px-[10px]' : 'w-[228px] px-[14px]'
      }`}
    >
      <div
        className={`mb-8 flex min-h-[28px] items-center transition-[gap] duration-[420ms] ease-[var(--ease-out)] ${
          collapsed ? 'justify-center gap-0' : 'justify-between gap-2'
        }`}
      >
        <div
          className={`flex items-center transition-[gap] duration-[420ms] ease-[var(--ease-out)] ${
            collapsed ? 'gap-0' : 'gap-2'
          }`}
        >
          <span className="relative flex-shrink-0">
            <img src={logoMark} alt="Stafy" className="h-7 w-7 rounded-[7px]" />
            <SeasonHat area={pathname === '/me' || pathname.startsWith('/me/') ? 'personal' : 'company'} size={28} />
          </span>
          <span
            className={`overflow-hidden whitespace-nowrap text-[18px] font-bold text-ink transition-[max-width,opacity] duration-[300ms] ease-[var(--ease-out)] ${
              collapsed ? 'max-w-0 opacity-0' : 'max-w-[120px] opacity-100'
            }`}
          >
            Stafy
          </span>
        </div>
        <button
          type="button"
          aria-label="Restrânge meniul"
          title="Restrânge meniul"
          onClick={() => setCollapsed(true)}
          className={`flex flex-shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-md border text-ink-soft transition-[opacity,background-color,color,width,height,border-width] duration-[220ms] ease-[var(--ease-out)] hover:bg-primary-soft hover:text-primary ${
            collapsed
              ? 'pointer-events-none h-0 w-0 border-0 opacity-0'
              : 'h-7 w-7 border-line bg-surface opacity-100'
          }`}
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
      </div>

      <button
        type="button"
        aria-label="Extinde meniul"
        title="Extinde meniul"
        onClick={() => setCollapsed(false)}
        className={`absolute -right-3 top-5 z-10 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-ink-soft shadow-[var(--shadow-sm)] transition-[opacity,background-color,color] duration-[180ms] hover:bg-primary-soft hover:text-primary ${
          collapsed ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <ChevronLeft className="h-3.5 w-3.5 rotate-180 transition-transform duration-[220ms] ease-[var(--ease-out)]" />
      </button>

      {showSwitcher && !collapsed && <WorkspaceSwitcher mode={effectiveMode} onChange={changeMode} />}
      <button
        type="button"
        onClick={openPalette}
        aria-label={`Caută (${PALETTE_KEY})`}
        title={collapsed ? `Caută (${PALETTE_KEY})` : undefined}
        className={`mb-3 flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-[10px] bg-surface-2 text-[13px] text-ink-muted transition-[color,box-shadow] hover:text-ink-soft hover:shadow-[inset_0_0_0_1px_var(--color-line)] ${
          collapsed ? 'justify-center px-0' : 'pl-[11px] pr-2'
        }`}
      >
        <Search className="size-4 shrink-0" />
        {!collapsed && (
          <>
            <span className="flex-1 text-left">Caută…</span>
            <kbd className="rounded-md bg-surface px-1.5 py-0.5 text-[11px] font-semibold shadow-[inset_0_0_0_1px_var(--color-line)]">{PALETTE_KEY}</kbd>
          </>
        )}
      </button>
      <nav ref={navRef} className="relative flex flex-col gap-0.5">
        <span
          ref={pillRef}
          aria-hidden
          className="pointer-events-none absolute inset-x-0 rounded-md bg-ink/10 opacity-0 transition-[top,height,opacity] [transition-duration:520ms,520ms,300ms] ease-[var(--ease-out)] motion-reduce:transition-none"
        />
        {navItems.map((item) => {
          const active = isActivePath(item.to, pathname)
          const Icon = item.icon
          return (
            <Link
              key={item.to}
              to={item.to}
              data-nav-to={item.to}
              aria-label={item.label}
              title={item.label}
              className={`relative z-10 flex items-center rounded-md text-[14px] font-medium no-underline transition-[color,background-color,padding,gap] [transition-duration:300ms,300ms,420ms,420ms] ease-[var(--ease-out)] ${
                collapsed ? 'justify-center gap-0 px-0 py-[11px]' : 'gap-2.5 px-3 py-2.5'
              } ${
                active
                  ? 'font-semibold text-ink'
                  : 'text-ink-soft hover:bg-surface-2'
              }`}
            >
              <Icon
                className="h-[18px] w-[18px] flex-shrink-0 text-current"
              />
              <span
                className={`overflow-hidden text-ellipsis whitespace-nowrap transition-[max-width,opacity] duration-[300ms] ease-[var(--ease-out)] ${
                  collapsed ? 'max-w-0 opacity-0' : 'max-w-[140px] opacity-100'
                }`}
              >
                {item.label}
              </span>
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto pt-3.5">
        <button
          type="button"
          aria-label="Trimite feedback"
          title={collapsed ? 'Trimite feedback' : undefined}
          onClick={() => setFeedback((f) => ({ key: f.key + 1, open: true }))}
          className={`mb-1.5 flex w-full cursor-pointer items-center gap-2.5 rounded-md text-[13px] font-medium text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink ${
            collapsed ? 'justify-center px-0 py-[9px]' : 'px-3 py-2'
          }`}
        >
          <MessageSquare className="h-4 w-4 flex-shrink-0" />
          {!collapsed && <span>Feedback</span>}
        </button>
        <UserMenu collapsed={collapsed} mode={effectiveMode} canSwitch={showSwitcher} onMode={changeMode} />
      </div>
      <FeedbackSheet key={feedback.key} open={feedback.open} onClose={() => setFeedback((f) => ({ ...f, open: false }))} />
    </aside>
  )
}
