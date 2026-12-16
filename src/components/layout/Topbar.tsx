import { Link, useRouterState } from '@tanstack/react-router'
import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTopBarState } from '@stafy/hooks/useTopBar'
import { useProfile } from '@stafy/hooks/useProfile'
import { getInitials } from '@stafy/utils/initials'
import { NewEntryButton } from '@stafy/features/personal-workspace/components/NewEntryButton'
import { HeaderTimer } from '@stafy/features/personal-workspace/components/HeaderTimer'
import { TodayPill } from '@stafy/features/personal-workspace/components/TodayPill'
import { PhoneAccountSheet } from '@stafy/components/layout/PhoneAccountSheet'

export function Topbar() {
  const { title, subtitle, breadcrumb, crumbHeading, action, backTo } = useTopBarState()
  const back = backTo ?? (breadcrumb && breadcrumb.length > 1 ? breadcrumb[breadcrumb.length - 2].to : undefined)
  const [account, setAccount] = useState(false)
  const { data: profile } = useProfile()
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const isPersonal = pathname === '/me' || pathname.startsWith('/me/')
  return (
    <header className="sticky top-0 z-10 flex min-h-16 flex-shrink-0 items-center gap-4 border-b border-line-soft bg-page px-5 py-3 md:h-14 md:min-h-0 md:px-8 md:py-0">
      {back && (
        <Link to={back} aria-label="Înapoi" className="-ml-2 flex size-9 flex-shrink-0 items-center justify-center rounded-full text-ink no-underline active:bg-ink/[0.07] md:hidden">
          <ChevronLeft aria-hidden className="size-[22px]" />
        </Link>
      )}
      <div className="min-w-0 flex-1">
        {breadcrumb && breadcrumb.length > 0 && (
          <div className={`flex items-center gap-1.5 ${crumbHeading ? 'text-[15px] font-semibold md:text-base' : 'mb-0.5 text-[12px]'} text-ink-muted`}>
            {breadcrumb.map((item, i) => {
              const isLast = i === breadcrumb.length - 1
              return (
                <span key={item.label} className={`flex items-center gap-1.5 ${back && !isLast ? 'max-md:hidden' : ''}`}>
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
        {!crumbHeading && <h1 className="truncate text-[17px] font-bold tracking-[-0.015em] md:text-base md:font-semibold md:tracking-[-0.01em] text-ink">{title}</h1>}
        {subtitle && <p className="mt-px md:hidden truncate text-[12px] text-ink-muted">{subtitle}</p>}
        {isPersonal && pathname !== '/me' && <HeaderTimer />}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
      {isPersonal && <TodayPill />}
      {isPersonal && <NewEntryButton />}
      {/* Phones: the avatar opens the account sheet (what the sidebar's user menu is on desktop). */}
      {pathname !== '/me/profile' && (
        <button
          type="button"
          onClick={() => setAccount(true)}
          aria-label="Contul tău"
          title="Contul tău"
          data-tour="account"
          className="flex size-[34px] flex-shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary-soft text-[12px] font-bold text-primary-text transition-transform active:scale-95 md:hidden"
        >
          {getInitials(profile?.first_name, profile?.last_name)}
        </button>
      )}
      <PhoneAccountSheet open={account} onClose={() => setAccount(false)} pathname={pathname} />
    </header>
  )
}
