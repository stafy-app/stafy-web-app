import { Navigate, Outlet } from '@tanstack/react-router'
import logoMark from '@stafy/assets/stafy_logo.svg'
import { FullscreenSpinner } from '@stafy/components/layout/FullscreenSpinner'
import { AuthPitch } from '@stafy/components/auth/AuthPitch'
import { SeasonHat } from '@stafy/features/seasonal/components/SeasonHat'
import { SeasonLayer } from '@stafy/features/seasonal/components/SeasonLayer'
import { useAuth } from '@stafy/hooks/useAuth'

// Login / register / forgot password: one canvas; pitch on the left from `lg` up, the form card on the right.
export function AuthLayout() {
  const { authResolved, firebaseUser } = useAuth()

  if (!authResolved) {
    return <FullscreenSpinner />
  }

  if (firebaseUser) {
    return <Navigate to="/" />
  }

  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-page text-ink">
      <SeasonLayer area="login" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-56 -z-10 size-[620px] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-primary)_20%,transparent),transparent_68%)] blur-[70px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-72 -left-48 -z-10 size-[560px] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-primary)_12%,transparent),transparent_70%)] blur-[80px]"
      />
      <header className="flex items-center gap-2.5 px-[22px] pt-4 lg:px-12 lg:pt-6">
        <span className="relative flex-shrink-0">
          <img src={logoMark} alt="" className="size-[30px] rounded-lg" />
          <SeasonHat area="login" size={30} />
        </span>
        <span className="text-[19px] font-bold tracking-[-0.02em]">Stafy</span>
      </header>
      <div className="flex flex-1 items-start lg:items-center lg:flex-row-reverse">
        <main className="flex flex-1 justify-center px-4 py-4 lg:max-w-[600px] lg:px-12">
          <div className="w-full max-w-[420px] rounded-3xl bg-surface p-[clamp(20px,4vw,28px)] shadow-float-lg ring-1 ring-line-soft">
            <Outlet />
          </div>
        </main>
        <AuthPitch />
      </div>
      <p className="px-[22px] pb-4 text-center text-xs text-ink-muted lg:px-12 lg:pb-6 lg:text-left">
        © {new Date().getFullYear()} Stafy
      </p>
    </div>
  )
}
