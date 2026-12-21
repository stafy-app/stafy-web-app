import { Link, useRouter } from '@tanstack/react-router'
import { AuthShell } from '@stafy/features/auth/components/AuthShell'
import { AuthCard } from '@stafy/features/auth/components/AuthCard'
import { AUTH_SECONDARY, AUTH_SUBMIT } from '@stafy/features/auth/components/authStyles'

// Works signed in or out: no auth hooks, so it renders under the root route without a layout gate.
export default function NotFoundPage() {
  const router = useRouter()
  return (
    <AuthShell>
      <AuthCard
        eyebrow={<p className="mb-2 text-[13px] font-semibold uppercase tracking-[0.14em] text-primary-text">Eroare 404</p>}
        title="Pagina nu există"
        subtitle="Adresa poate fi greșită sau pagina a fost mutată."
      >
        <Link to="/" className={AUTH_SUBMIT}>
          Mergi la pagina de start
        </Link>
        <button type="button" className={AUTH_SECONDARY} onClick={() => router.history.back()}>
          Înapoi
        </button>
      </AuthCard>
    </AuthShell>
  )
}
