import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { AuthHeading } from '@stafy/features/auth/components/AuthHeading'
import { AuthError } from '@stafy/features/auth/components/AuthError'
import { AuthField } from '@stafy/features/auth/components/AuthField'
import { AuthPassword } from '@stafy/features/auth/components/AuthPassword'
import { LoginAnnouncements } from '@stafy/features/announcements/components/LoginAnnouncements'
import { AUTH_LINK, AUTH_SUBMIT } from '@stafy/features/auth/components/authStyles'
import { useAuth } from '@stafy/hooks/useAuth'
import { OrphanRegistrationError } from '@stafy/utils/authError'
import { consumeBlockedMessage } from '@stafy/utils/authBlockedMessage'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(() => consumeBlockedMessage())
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)
    try {
      await login(email, password)
    } catch (err) {
      if (err instanceof OrphanRegistrationError) {
        navigate({ to: '/complete-registration' })
        return
      }
      setError(err instanceof Error ? err.message : 'A apărut o eroare neașteptată. Încearcă din nou.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <AuthHeading title="Bine ai revenit" subtitle="Intră în contul tău Stafy." />
      <LoginAnnouncements />
      {error && <AuthError message={error} />}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
          labelRight={
            <Link to="/forgot-password" className={`${AUTH_LINK} text-[12.5px]`}>
              Ai uitat parola?
            </Link>
          }
          required
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="••••••••"
          delay={110}
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className={`${AUTH_SUBMIT} animate-fade-slide-in`}
          style={{ animationDelay: '160ms' }}
        >
          {isSubmitting ? <span className="loading loading-spinner loading-sm" /> : 'Intră în cont'}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-ink-muted">
        Nu ai cont?{' '}
        <Link to="/register" className={AUTH_LINK}>
          Creează unul
        </Link>
      </p>
    </>
  )
}
