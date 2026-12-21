import { createRootRoute, createRoute, createRouter, Outlet, redirect } from '@tanstack/react-router'
import { AppLayout } from '@stafy/layouts/AppLayout'
import { AuthLayout } from '@stafy/layouts/AuthLayout'
import { AdminLayout } from '@stafy/layouts/AdminLayout'
import { OnboardingLayout } from '@stafy/layouts/OnboardingLayout'
import { CompleteRegistrationLayout } from '@stafy/layouts/CompleteRegistrationLayout'
import DashboardPage from '@stafy/features/dashboard/pages/DashboardPage'
import { TeamPeoplePage, TeamInvitationsPage } from '@stafy/features/team/pages/TeamPage'
import EmployeeProfilePage from '@stafy/features/employee-profile/pages/EmployeePage'
import HomePage from '@stafy/features/personal-workspace/pages/HomePage'
import HistoryPage from '@stafy/features/personal-workspace/pages/HistoryPage'
import RatesPage from '@stafy/features/personal-workspace/pages/RatesPage'
import { PersonalSettingsPage } from '@stafy/features/settings/pages/SettingsPage'
import ReportsPage from '@stafy/features/reports/pages/ReportsPage'
import SettingsPage from '@stafy/features/settings/pages/SettingsPage'
import AuditPage from '@stafy/features/audit/pages/AuditPage'
import AdminOverviewPage from '@stafy/features/admin/pages/AdminOverviewPage'
import AdminCompaniesPage from '@stafy/features/admin/pages/AdminCompaniesPage'
import AdminAuditPage from '@stafy/features/admin/pages/AdminAuditPage'
import AdminInfraPage from '@stafy/features/admin/pages/AdminInfraPage'
import AdminAnnouncementsPage from '@stafy/features/admin/pages/AdminAnnouncementsPage'
import AdminSeasonsPage from '@stafy/features/admin/pages/AdminSeasonsPage'
import AdminAccountPage from '@stafy/features/admin/pages/AdminAccountPage'
import ForgotPasswordPage from '@stafy/features/auth/pages/ForgotPasswordPage'
import LoginPage from '@stafy/features/auth/pages/LoginPage'
import RegisterPage from '@stafy/features/auth/pages/RegisterPage'
import CompleteRegistrationPage from '@stafy/features/auth/pages/CompleteRegistrationPage'
import OnboardingPage from '@stafy/features/auth/pages/OnboardingPage'
import TestsPage from '@stafy/pages/tests/TestsPage'
import NotFoundPage from '@stafy/pages/NotFoundPage'

const rootRoute = createRootRoute({
  component: () => <Outlet />,
})

const appLayoutRoute = createRoute({
  id: '_app',
  getParentRoute: () => rootRoute,
  component: AppLayout,
  // `?entry=new` opens the new-entry dialog on any page (see EntryDialogHost); `?install=1` the install sheet (InstallHost).
  validateSearch: (search: Record<string, unknown>): { entry?: 'new'; install?: 1 } => ({
    ...(search.entry === 'new' && { entry: 'new' as const }),
    ...(Number(search.install) === 1 && { install: 1 as const }),
  }),
})

const dashboardRoute = createRoute({
  path: '/',
  getParentRoute: () => appLayoutRoute,
  component: DashboardPage,
})

// `?invite=1` opens the invite dialog on the Echipă page (command palette).
const inviteSearch = (search: Record<string, unknown>): { invite?: 1 } => (Number(search.invite) === 1 ? { invite: 1 } : {})

const teamRoute = createRoute({
  path: '/team',
  getParentRoute: () => appLayoutRoute,
  validateSearch: inviteSearch,
  component: TeamPeoplePage,
})

const employeeProfileRoute = createRoute({
  path: '/team/$employeeId',
  getParentRoute: () => appLayoutRoute,
  component: EmployeeProfilePage,
})

const invitationsRoute = createRoute({
  path: '/invitations',
  getParentRoute: () => appLayoutRoute,
  validateSearch: inviteSearch,
  component: TeamInvitationsPage,
})

const reportsRoute = createRoute({
  path: '/reports',
  getParentRoute: () => appLayoutRoute,
  component: ReportsPage,
})

const settingsRoute = createRoute({
  path: '/settings',
  getParentRoute: () => appLayoutRoute,
  component: SettingsPage,
})

const auditRoute = createRoute({
  path: '/audit',
  getParentRoute: () => appLayoutRoute,
  component: AuditPage,
})

const myDashboardRoute = createRoute({
  path: '/me',
  getParentRoute: () => appLayoutRoute,
  component: HomePage,
})

// The old attendance page is the new-entry dialog now; keep the URL working.
const myAttendanceRoute = createRoute({
  path: '/me/attendance',
  getParentRoute: () => appLayoutRoute,
  beforeLoad: () => {
    throw redirect({ to: '/me/history', search: { entry: 'new' } })
  },
})

const myHistoryRoute = createRoute({
  path: '/me/history',
  getParentRoute: () => appLayoutRoute,
  component: HistoryPage,
})

const myRatesRoute = createRoute({
  path: '/me/rates',
  getParentRoute: () => appLayoutRoute,
  component: RatesPage,
})

const myProfileRoute = createRoute({
  path: '/me/profile',
  getParentRoute: () => appLayoutRoute,
  component: PersonalSettingsPage,
})

// Sibling of `_app`, not a child: AppLayout bounces platform admins to /admin,
// so nesting under it would loop.
const adminLayoutRoute = createRoute({
  id: '_admin',
  getParentRoute: () => rootRoute,
  component: AdminLayout,
})

const adminOverviewRoute = createRoute({
  path: '/admin',
  getParentRoute: () => adminLayoutRoute,
  component: AdminOverviewPage,
})

const adminCompaniesRoute = createRoute({
  path: '/admin/companies',
  getParentRoute: () => adminLayoutRoute,
  validateSearch: (search: Record<string, unknown>): { attention?: 1 } => ({
    attention: search.attention === 1 || search.attention === '1' ? 1 : undefined,
  }),
  component: AdminCompaniesPage,
})

const adminAnnouncementsRoute = createRoute({
  path: '/admin/announcements',
  getParentRoute: () => adminLayoutRoute,
  component: AdminAnnouncementsPage,
})

const adminSeasonsRoute = createRoute({
  path: '/admin/seasons',
  getParentRoute: () => adminLayoutRoute,
  component: AdminSeasonsPage,
})

const adminInfraRoute = createRoute({
  path: '/admin/infra',
  getParentRoute: () => adminLayoutRoute,
  component: AdminInfraPage,
})

const adminAuditRoute = createRoute({
  path: '/admin/audit',
  getParentRoute: () => adminLayoutRoute,
  component: AdminAuditPage,
})

const adminAccountRoute = createRoute({
  path: '/admin/account',
  getParentRoute: () => adminLayoutRoute,
  component: AdminAccountPage,
})

const authLayoutRoute = createRoute({
  id: '_auth',
  getParentRoute: () => rootRoute,
  component: AuthLayout,
})

const loginRoute = createRoute({
  path: '/login',
  getParentRoute: () => authLayoutRoute,
  component: LoginPage,
})

const forgotPasswordRoute = createRoute({
  path: '/forgot-password',
  getParentRoute: () => authLayoutRoute,
  component: ForgotPasswordPage,
})

const registerRoute = createRoute({
  path: '/register',
  getParentRoute: () => authLayoutRoute,
  // `?email=` comes from the invitation email's button (stafy-backend invitation template) and
  // pre-fills the form, so the account is created with the invited address.
  validateSearch: (search: Record<string, unknown>): { email?: string } => ({
    email: typeof search.email === 'string' ? search.email : undefined,
  }),
  component: RegisterPage,
})

const onboardingLayoutRoute = createRoute({
  id: '_onboarding',
  getParentRoute: () => rootRoute,
  component: OnboardingLayout,
})

const onboardingRoute = createRoute({
  path: '/onboarding',
  getParentRoute: () => onboardingLayoutRoute,
  component: OnboardingPage,
})

const completeRegistrationLayoutRoute = createRoute({
  id: '_complete-registration',
  getParentRoute: () => rootRoute,
  component: CompleteRegistrationLayout,
})

const completeRegistrationRoute = createRoute({
  path: '/complete-registration',
  getParentRoute: () => completeRegistrationLayoutRoute,
  component: CompleteRegistrationPage,
})

// Dev-only shadow route — never spliced into the tree in production builds,
// so it doesn't exist in the prod route tree at all (not just unlinked).
const testsRoute = createRoute({
  path: '/tests',
  getParentRoute: () => rootRoute,
  component: TestsPage,
})

const routeTree = rootRoute.addChildren([
  appLayoutRoute.addChildren([
    dashboardRoute,
    teamRoute,
    employeeProfileRoute,
    myDashboardRoute,
    myAttendanceRoute,
    myHistoryRoute,
    myRatesRoute,
    myProfileRoute,
    invitationsRoute,
    reportsRoute,
    auditRoute,
    settingsRoute,
  ]),
  adminLayoutRoute.addChildren([
    adminOverviewRoute,
    adminCompaniesRoute,
    adminAnnouncementsRoute,
    adminSeasonsRoute,
    adminInfraRoute,
    adminAuditRoute,
    adminAccountRoute,
  ]),
  authLayoutRoute.addChildren([loginRoute, registerRoute, forgotPasswordRoute]),
  onboardingLayoutRoute.addChildren([onboardingRoute]),
  completeRegistrationLayoutRoute.addChildren([completeRegistrationRoute]),
  ...(import.meta.env.DEV ? [testsRoute] : []),
])

export const router = createRouter({ routeTree, defaultNotFoundComponent: NotFoundPage })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
