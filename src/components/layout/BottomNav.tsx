import '@stafy/features/personal-workspace/personal-workspace.css'
import { useLayoutEffect, useRef, useState } from 'react'
import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import { History, Home, Plus, Square, Wallet, User, Users, Download, Settings, ShieldCheck } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useOpenEntryDialog } from '@stafy/features/personal-workspace/hooks/useOpenEntryDialog'
import { useMyTimer, useStopTimer } from '@stafy/features/personal-workspace/hooks/useTimer'
import { useTodayHours } from '@stafy/features/personal-workspace/hooks/useTodayHours'
import { fmtClock, flashTimerBar, useTimerElapsed } from '@stafy/features/personal-workspace/utils/timer'
import { useProfile } from '@stafy/hooks/useProfile'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  /** The centre "+": opens the new-entry dialog instead of navigating. */
  entry?: boolean
}

const COMPANY_NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Acasă', icon: Home },
  { to: '/team', label: 'Echipă', icon: Users },
  { to: '/reports', label: 'Rapoarte', icon: Download },
  { to: '/settings', label: 'Setări', icon: Settings },
]

const PERSONAL_NAV_ITEMS: NavItem[] = [
  { to: '/me', label: 'Acasă', icon: Home },
  { to: '/me/rates', label: 'Tarife', icon: Wallet },
  { to: '/me/attendance', label: 'Pontaj nou', icon: Plus, entry: true },
  { to: '/me/history', label: 'Istoric', icon: History },
  { to: '/me/profile', label: 'Profil', icon: User },
]

// Platform admins get the way to the console as one extra item.
const ADMIN_NAV_ITEM: NavItem = { to: '/admin', label: 'Admin', icon: ShieldCheck }

function isActivePath(itemTo: string, pathname: string) {
  if (itemTo === '/' || itemTo === '/me') return pathname === itemTo
  // Invitații is a tab of Echipă, not a nav item of its own.
  if (itemTo === '/team' && pathname === '/invitations') return true
  return pathname === itemTo || pathname.startsWith(`${itemTo}/`)
}

// Bottom navigation bar for phones (<md): same items as the sidebar's current
// workspace, thumb-reachable, safe-area aware. The desktop Sidebar stays
// untouched above the breakpoint (hidden there via md:hidden on both sides).
export function BottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const { data: profile } = useProfile()
  const openEntry = useOpenEntryDialog()
  const navigate = useNavigate()
  const timer = useMyTimer(pathname === '/me' || pathname.startsWith('/me/')).data
  const stop = useStopTimer()
  const ms = useTimerElapsed(timer)
  const today = useTodayHours(pathname === '/me' || pathname.startsWith('/me/'))
  const isEmployee = profile?.role === 'employee'
  const isAdmin = profile?.role === 'admin'
  const baseItems = isEmployee
    ? PERSONAL_NAV_ITEMS
    : pathname === '/me' || pathname.startsWith('/me/')
      ? PERSONAL_NAV_ITEMS
      : COMPANY_NAV_ITEMS
  const navItems = isAdmin ? [...baseItems, ADMIN_NAV_ITEM] : baseItems

  const entryIdx = navItems.findIndex((n) => n.entry)
  const withAdd = entryIdx >= 0
  const navRef = useRef<HTMLElement>(null)
  const [W, setW] = useState(() => Math.max(280, window.innerWidth - 32))
  useLayoutEffect(() => {
    const el = navRef.current
    if (!el) return
    const ro = new ResizeObserver(([en]) => setW(Math.round(en.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  // One SVG outline: rounded bar with a smooth swell that cradles the "+" (the shape clips the glass, casts the shadow and draws the hairline).
  const H = 56
  const B = 12
  const R = 22
  const HW = 58
  const T = H + B
  const cx = withAdd ? ((entryIdx + 0.5) / navItems.length) * W : W / 2
  const d = [
    `M0,${B + R}`,
    `A${R},${R} 0 0 1 ${R},${B}`,
    ...(withAdd ? [`L${cx - HW},${B}`, `C${cx - HW * 0.42},${B} ${cx - HW * 0.5},0 ${cx},0`, `C${cx + HW * 0.5},0 ${cx + HW * 0.42},${B} ${cx + HW},${B}`] : []),
    `L${W - R},${B}`,
    `A${R},${R} 0 0 1 ${W},${B + R}`,
    `L${W},${T - R}`,
    `A${R},${R} 0 0 1 ${W - R},${T}`,
    `L${R},${T}`,
    `A${R},${R} 0 0 1 0,${T - R}`,
    'Z',
  ].join(' ')
  const SVG = { width: W, height: T, viewBox: `0 0 ${W} ${T}`, 'aria-hidden': true as const, className: 'pointer-events-none absolute inset-0 block overflow-visible' }

  return (
    <nav
      ref={navRef}
      aria-label="Navigare principală"
      className="fixed inset-x-4 z-30 md:hidden"
      style={{ height: T, bottom: 'calc(env(safe-area-inset-bottom) + 10px)' }}
    >
      <svg {...SVG}>
        <defs>
          <filter id="navShadow" x="-20%" y="-50%" width="140%" height="220%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>
        <path d={d} style={{ fill: 'var(--color-nav-shadow)' }} filter="url(#navShadow)" transform="translate(0 8)" />
      </svg>
      <div aria-hidden="true" className="absolute inset-0 bg-surface-2/[0.68] backdrop-blur-xl backdrop-saturate-[1.8]" style={{ clipPath: `path("${d}")` }} />
      <svg {...SVG}>
        <path d={d} fill="none" stroke="color-mix(in srgb, var(--color-ink) 10%, transparent)" strokeWidth="1" />
      </svg>
      <div className="absolute inset-x-0 bottom-0 grid px-1.5" style={{ height: H, gridTemplateColumns: `repeat(${navItems.length}, minmax(0, 1fr))` }}>
        {navItems.map((item) => {
          const Icon = item.icon
          if (item.entry) return <span key={item.to} />
          const active = isActivePath(item.to, pathname)
          return (
            <Link
              key={item.to}
              to={item.to}
              data-nav-to={item.to}
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-[3px] text-[10px] font-medium tracking-[0.01em] no-underline transition-colors duration-200 active:scale-95 ${active ? 'text-ink' : 'text-ink-muted'}`}
            >
              <span className={`flex h-[30px] w-[50px] items-center justify-center rounded-full transition-colors duration-200 ${active ? 'bg-ink/10' : ''}`}>
                <Icon className="size-[22px]" strokeWidth={active ? 2 : 1.6} />
              </span>
              <span className={active ? 'font-semibold' : ''}>{item.label}</span>
            </Link>
          )
        })}
      </div>
      {withAdd && (
        <div className="absolute top-[-2px] -translate-x-1/2" style={{ left: cx }}>
          <button
            type="button"
            data-tour="new-entry"
            disabled={stop.isPending}
            onClick={() => {
              if (!timer) return openEntry()
              if (timer.stopped_at) {
                void navigate({ to: '/me' })
                flashTimerBar()
              } else stop.mutate()
            }}
            aria-label={timer ? `Oprește cronometrul (${timer.activity.activity_name}, ${fmtClock(ms)}) și salvează` : 'Pontaj nou'}
            className={`flex size-11 items-center justify-center rounded-full bg-primary text-primary-content transition-transform active:scale-90 ${timer && !timer.stopped_at ? 'motion-safe:animate-[timer-ring_2.4s_ease-out_infinite]' : ''} ${!timer && today.ready && today.hours === 0 ? 'motion-safe:animate-[nudge-up_900ms_var(--ease-out)_700ms_2]' : ''}`}
          >
            {timer ? <Square aria-hidden="true" className="size-[15px] fill-current" /> : <Plus aria-hidden="true" className="size-5" strokeWidth={2.2} />}
          </button>
          {timer && (
            <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-11 -translate-x-1/2 whitespace-nowrap text-[10px] font-bold tabular-nums text-primary-text">
              {timer.stopped_at ? 'de salvat' : fmtClock(ms).replace(/^00:/, '')}
            </span>
          )}
        </div>
      )}
    </nav>
  )
}