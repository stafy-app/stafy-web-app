import { Navigate, Outlet, useRouterState } from '@tanstack/react-router'
import { SessionGate } from '@stafy/components/layout/SessionGate'
import { Sidebar } from '@stafy/components/layout/Sidebar'
import { BottomNav } from '@stafy/components/layout/BottomNav'
import { Topbar } from '@stafy/components/layout/Topbar'
import { AnnouncementModal } from '@stafy/features/announcements/components/AnnouncementModal'
import { OfflineBanner } from '@stafy/components/layout/OfflineBanner'
import { PlanStatusBanner } from '@stafy/features/subscription/components/PlanStatusBanner'
import { SeasonLayer } from '@stafy/features/seasonal/components/SeasonLayer'
import { TourGate } from '@stafy/features/tour/components/TourGate'
import { CommandPalette } from '@stafy/components/layout/CommandPalette'
import { InstallHost } from '@stafy/features/pwa-install/components/InstallHost'
import { EntryDialogHost } from '@stafy/features/personal-workspace/components/EntryDialogHost'
import { IncomingInvitations } from '@stafy/features/invitations/components/IncomingInvitations'
import { TopBarProvider } from '@stafy/context/TopBarProvider'
import { setBlockedMessage } from '@stafy/utils/authBlockedMessage'

const COMPANY_PATHS = ['/', '/team', '/invitations', '/reports', '/audit', '/settings']

export function AppLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  return (
    <SessionGate>
      {(profile) => {
        // A platform admin has no special access to any company (no backend bypass), but
        // is the owner of their own personal company, so both shells work for them like
        // for any owner; the console (AdminLayout, /admin/*) is reached from the
        // sidebar's "Admin" button. See stafy-web-app/docs/modules/admin-dashboard.md.

        // Employees use the /me personal shell (same pages managers use for self
        // time-tracking). Company routes (/, /team, /invitations, /reports, /settings)
        // are require_company_role(min="manager") on the backend — redirect instead of
        // letting them land on pages that would just 403.
        // No onboarding_completed check for employees — they have no onboarding step
        // (onboarding_completed is set true at register time, see OnboardingLayout).
        if (profile.role === 'employee') {
          if (pathname !== '/me' && !pathname.startsWith('/me/')) {
            // Only for a real manager page: while a sign-out navigates (to /login) this branch also renders, and the
            // message would then greet the next person on the login screen.
            if (COMPANY_PATHS.some((p) => (p === '/' ? pathname === '/' : pathname === p || pathname.startsWith(`${p}/`)))) setBlockedMessage('Pagina aceea e doar pentru manageri, așa că te-am adus în spațiul tău personal.')
            return <Navigate to="/me" />
          }
        } else if (!profile.onboarding_completed) {
          return <Navigate to="/onboarding" />
        }

        return (
          <TopBarProvider>
            <AnnouncementModal />
            <SeasonLayer area={pathname === '/me' || pathname.startsWith('/me/') ? 'personal' : 'company'} />
            <EntryDialogHost />
            <InstallHost />
            <CommandPalette />
            <TourGate />
            <OfflineBanner />
            <div className="flex min-h-screen">
              <Sidebar />
              <div className="flex min-w-0 flex-1 flex-col">
                <Topbar />
                <PlanStatusBanner />
                <main className="flex-1 overflow-x-clip p-4 pb-24 sm:p-6 md:px-8 md:pt-7 md:pb-12">
                  <IncomingInvitations />
                  {/* Re-keyed per page (the Team/Invitations tabs share one) so a page change fades in but a tab switch keeps its state. */}
                  <div key={pathname === '/invitations' ? '/team' : pathname} className="page-in">
                    <Outlet />
                  </div>
                </main>
                <BottomNav />
              </div>
            </div>
          </TopBarProvider>
        )
      }}
    </SessionGate>
  )
}
