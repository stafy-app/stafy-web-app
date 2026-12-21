import { useState, type FormEvent } from 'react'
import { Link, useSearch } from '@tanstack/react-router'
import { AuthError } from '@stafy/features/auth/components/AuthError'
import { AuthField } from '@stafy/features/auth/components/AuthField'
import { AuthHeading } from '@stafy/features/auth/components/AuthHeading'
import { AuthPassword } from '@stafy/features/auth/components/AuthPassword'
import { PasswordStrength } from '@stafy/features/auth/components/PasswordStrength'
import { LegalConsentCheckbox } from '@stafy/features/auth/components/LegalConsentCheckbox'
import { AUTH_LINK, AUTH_SUBMIT } from '@stafy/features/auth/components/authStyles'
import { useAuth } from '@stafy/hooks/useAuth'
import { ICONS } from '@stafy/lib/icons'

// Two client-side steps on one route; the Firebase + backend account is created only at the last submit.
export default function RegisterPage() {
  const { register } = useAuth()
  const [step, setStep] = useState<1 | 2>(1)
  // Pre-filled from the invitation email's link (`/register?email=…`); still editable.
  const { email: invitedEmail } = useSearch({ from: '/_auth/register' })
  const [email, setEmail] = useState(() => invitedEmail ?? '')
  const [password, setPassword] = useState('')
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleNext(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setStep(2)
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)
    try {
      await register({ firstName, lastName, email, password, role: 'owner' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'A apărut o eroare neașteptată. Încearcă din nou.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      {step === 1 ? (
        <>
          <AuthHeading title="Creează-ți contul" subtitle="Gratuit 45 de zile, fără card." />
          <form key="step1" onSubmit={handleNext} className="flex flex-col gap-3">
            <AuthField
              label="Email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="nume@companie.ro"
              delay={60}
            />
            <AuthPassword
              label="Parolă"
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Minim 6 caractere"
              hint={<PasswordStrength password={password} />}
              delay={100}
            />
            <div className="animate-fade-slide-in" style={{ animationDelay: '140ms' }}>
              <LegalConsentCheckbox checked={acceptedTerms} onChange={setAcceptedTerms} />
            </div>
            <button type="submit" className={`${AUTH_SUBMIT} animate-fade-slide-in`} style={{ animationDelay: '180ms' }}>
              Continuă
            </button>
          </form>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={() => setStep(1)}
            className="animate-fade-slide-in mb-3 inline-flex items-center gap-1 text-[13px] font-semibold text-ink-muted hover:text-ink"
          >
            <ICONS.chevronLeft size={14} aria-hidden="true" />
            Înapoi
          </button>
          <AuthHeading title="Cum te cheamă?" subtitle="Așa te vor vedea colegii în echipă." />
          {error && <AuthError message={error} />}
          <form key="step2" onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <AuthField
                label="Prenume"
                type="text"
                required
                autoFocus
                autoComplete="given-name"
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
                placeholder="Prenumele tău"
                delay={60}
              />
              <AuthField
                label="Nume"
                type="text"
                required
                autoComplete="family-name"
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
                placeholder="Numele tău"
                delay={90}
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`${AUTH_SUBMIT} animate-fade-slide-in`}
              style={{ animationDelay: '130ms' }}
            >
              {isSubmitting ? <span className="loading loading-spinner loading-sm" /> : 'Creează contul'}
            </button>
          </form>
        </>
      )}

      <p className="mt-4 text-center text-sm text-ink-muted">
        Ai deja cont?{' '}
        <Link to="/login" className={AUTH_LINK}>
          Intră în cont
        </Link>
      </p>
    </>
  )
}
