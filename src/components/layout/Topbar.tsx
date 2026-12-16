import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import { ChevronRight, Search } from 'lucide-react'
import { useTopBarState } from '@stafy/hooks/useTopBar'
import { useProfile } from '@stafy/hooks/useProfile'
import { getInitials } from '@stafy/utils/initials'
import { NewEntryButton } from '@stafy/features/personal-workspace/components/NewEntryButton'
import { HeaderTimer } from '@stafy/features/personal-workspace/components/HeaderTimer'
import { TodayPill } from '@stafy/features/personal-workspace/components/TodayPill'
import { openPalette } from '@stafy/components/layout/paletteStore'
import { DayNightSwitch } from '@stafy/features/seasonal/components/DayNightSwitch'

export function Topbar() {
  const { title, subtitle, breadcrumb, crumbHeading, action } = useTopBarState()
  const navigate = useNavigate()
  const { data: profile } = useProfile()
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const isPersonal = pathname === '/me' || pathname.startsWith('/me/')
  return (
    <header className="sticky top-0 z-10 flex min-h-16 flex-shrink-0 items-center gap-4 border-b border-line-soft bg-page px-5 py-3 md:h-14 md:min-h-0 md:px-8 md:py-0">
      <div className="min-w-0 flex-1">
        {breadcrumb && breadcrumb.length > 0 && (
          <div className={`flex items-center gap-1.5 ${crumbHeading ? 'text-[15px] font-semibold md:text-base' : 'mb-0.5 text-[12px]'} text-ink-muted`}>
            {breadcrumb.map((item, i) => {
              const isLast = i === breadcrumb.length - 1
              return (
                <span key={item.label} className="flex items-center gap-1.5">
                  {i > 0 && <ChevronRight className="h-3 w-3" />}
                  {isLast || !item.to ? (
                    <span className={crumbHeading ? 'truncate font-semibold tracking-[-0.01em] text-ink' : ''}>{item.label}</span>
                  ) : (
                    <Link
                      to={item.to}
                      className="text-ink-muted no-underline transition-colors hover:text-ink-soft"
                    >
                      {item.label}
                    </Link>
                  )}
                </span>
              )
            })}
          </div>
        )}
        {!crumbHeading && <h1 className="truncate text-[20px] font-bold tracking-[-0.028em] md:text-base md:font-semibold md:tracking-[-0.01em] text-ink">{title}</h1>}
        {subtitle && <p className="mt-0.5 md:hidden truncate text-[13px] text-ink-muted">{subtitle}</p>}
        {isPersonal && pathname !== '/me' && <HeaderTimer />}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
      {isPersonal && <TodayPill />}
      {isPersonal && !action && <NewEntryButton />}
      {/* Desktop: theme lives in the sidebar user menu. Phones have no sidebar yet. */}
      <button
        type="button"
        onClick={openPalette}
        aria-label="Caută"
        title="Caută"
        className="flex size-9 flex-shrink-0 cursor-pointer items-center justify-center rounded-full bg-surface-2 text-ink-soft transition-colors hover:text-ink md:hidden"
      >
        <Search aria-hidden className="size-4" />
      </button>
      <div className="md:hidden">
        <DayNightSwitch area={isPersonal ? 'personal' : 'company'} />
      </div>
      {isPersonal && (
        <button
          type="button"
          onClick={() => navigate({ to: '/me/profile' })}
          aria-label="Profilul meu"
          title="Profilul meu"
          className="flex h-11 w-11 flex-shrink-0 cursor-pointer md:hidden items-center justify-center rounded-full bg-primary-soft text-[13px] font-bold text-primary-text transition-transform hover:scale-105"
        >
          {getInitials(profile?.first_name, profile?.last_name)}
        </button>
      )}
    </header>
  )
}
