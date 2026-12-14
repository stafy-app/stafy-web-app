import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import { useTopBarState } from '@stafy/hooks/useTopBar'
import { useProfile } from '@stafy/hooks/useProfile'
import { getInitials } from '@stafy/utils/initials'
import { ThemeToggleButton } from '@stafy/components/layout/ThemeToggle'

export function Topbar() {
  const { title, subtitle, breadcrumb, action } = useTopBarState()
  const navigate = useNavigate()
  const { data: profile } = useProfile()
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const isPersonal = pathname === '/me' || pathname.startsWith('/me/')
  return (
    <header className="sticky top-0 z-10 flex min-h-16 flex-shrink-0 items-center gap-4 border-b border-line bg-surface px-5 py-3 md:min-h-[72px] md:px-8 md:py-3.5">
      <div className="min-w-0 flex-1">
        {breadcrumb && breadcrumb.length > 0 && (
          <div className="mb-0.5 flex items-center gap-1.5 text-[12px] text-[var(--color-ink-muted)]">
            {breadcrumb.map((item, i) => {
              const isLast = i === breadcrumb.length - 1
              return (
                <span key={item.label} className="flex items-center gap-1.5">
                  {i > 0 && <ChevronRight className="h-3 w-3" />}
                  {isLast || !item.to ? (
                    <span>{item.label}</span>
                  ) : (
                    <Link
                      to={item.to}
                      className="text-[var(--color-ink-muted)] no-underline transition-colors hover:text-[var(--color-ink-soft)]"
                    >
                      {item.label}
                    </Link>
                  )}
                </span>
              )
            })}
          </div>
        )}
        <h1 className="truncate text-[20px] font-bold tracking-[-0.028em] md:text-[24px] text-[var(--color-ink)]">{title}</h1>
        {subtitle && <p className="mt-0.5 truncate text-[13px] text-[var(--color-ink-muted)]">{subtitle}</p>}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
      {/* Desktop: theme lives in the sidebar user menu. Phones have no sidebar yet. */}
      <div className="md:hidden">
        <ThemeToggleButton />
      </div>
      {isPersonal && (
        <button
          type="button"
          onClick={() => navigate({ to: '/me/profile' })}
          aria-label="Profilul meu"
          title="Profilul meu"
          className="flex h-11 w-11 flex-shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[13px] font-bold text-[var(--color-primary-text)] transition-transform hover:scale-105"
        >
          {getInitials(profile?.first_name, profile?.last_name)}
        </button>
      )}
    </header>
  )
}
