import { useState, type FormEvent } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { AuthCard } from '@stafy/features/auth/components/AuthCard'
import { AuthError } from '@stafy/features/auth/components/AuthError'
import { AuthField } from '@stafy/features/auth/components/AuthField'
import { LegalConsentCheckbox } from '@stafy/features/auth/components/LegalConsentCheckbox'
import { AUTH_LINK, AUTH_SUBMIT } from '@stafy/features/auth/components/authStyles'
import { useAuth } from '@stafy/hooks/useAuth'

export default function CompleteRegistrationPage() {
  const { completeRegistration, logout, firebaseUser } = useAuth()
  const navigate = useNavigate()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)
    try {
      await completeRegistration({ firstName, lastName, role: 'owner' })
      // CompleteRegistrationLayout's gate only checks "signed in", not
      // "onboarded" — it can't, no profile exists until this call succeeds.
      // Navigate explicitly; AppLayout's own gate takes it from here
      // (redirects to /onboarding, same as a fresh register()).
      navigate({ to: '/' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'A apărut o eroare neașteptată. Încearcă din nou.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthCard
      title="Mai sunt câțiva pași"
      subtitle="Contul există, dar înregistrarea nu s-a terminat data trecută. Completează-ți numele ca să continui."
    >
      {error && <AuthError message={error} />}

      <p className="text-center text-sm text-[var(--color-ink-muted)]">
        Ești conectat ca <strong className="text-[var(--color-ink)]">{firebaseUser?.email}</strong>. Nu e contul tău?
        Deconectează-te mai jos.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-5">
          <AuthField
            label="Prenume"
            type="text"
            required
            autoComplete="given-name"
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            placeholder="Prenumele tău"
          />
          <AuthField
            label="Nume"
            type="text"
            required
            autoComplete="family-name"
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
            placeholder="Numele tău"
          />
        </div>

        <LegalConsentCheckbox checked={acceptedTerms} onChange={setAcceptedTerms} />

        <button type="submit" disabled={isSubmitting} className={AUTH_SUBMIT}>
          {isSubmitting ? <span className="loading loading-spinner loading-sm" /> : 'Continuă'}
        </button>
      </form>

      <p className="text-center text-sm">
        <button type="button" onClick={() => logout()} className={AUTH_LINK}>
          Deconectează-te
        </button>
      </p>
    </AuthCard>
  )
}
