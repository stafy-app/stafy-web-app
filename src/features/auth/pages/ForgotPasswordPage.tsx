import { useState, type FormEvent } from 'react'
import { Link } from '@tanstack/react-router'
import { AuthError } from '@stafy/features/auth/components/AuthError'
import { AuthField } from '@stafy/features/auth/components/AuthField'
import { AuthHeading } from '@stafy/features/auth/components/AuthHeading'
import { AUTH_LINK, AUTH_SECONDARY, AUTH_SUBMIT } from '@stafy/features/auth/components/authStyles'
import { useSendPasswordResetEmail } from '@stafy/hooks/useSendPasswordResetEmail'
import { ICONS } from '@stafy/lib/icons'
import { showToast } from '@stafy/lib/toast'

export default function ForgotPasswordPage() {
  const { mutateAsync, isPending } = useSendPasswordResetEmail()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function send(resend = false) {
    setError(null)
    try {
      await mutateAsync(email)
      setSent(true)
      if (resend) showToast('Link retrimis', { tone: 'success' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'A apărut o eroare neașteptată. Încearcă din nou.')
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    void send()
  }

  if (sent) {
    return (
      <div className="animate-fade-slide-in text-center">
        <span
          aria-hidden="true"
          className="mx-auto mb-[18px] grid size-14 place-items-center rounded-full bg-primary-soft text-primary"
        >
          <ICONS.mail size={24} />
        </span>
        <AuthHeading
          title="Verifică-ți emailul"
          subtitle={
            <>
              Am trimis linkul de resetare la <b className="text-ink">{email}</b>. Poate dura un minut.
            </>
          }
        />
        {error && <AuthError message={error} />}
        <Link to="/login" className={AUTH_SECONDARY}>
          Înapoi la autentificare
        </Link>
        <p className="mt-4 text-[13px] text-ink-muted">
          N-a venit?{' '}
          <button type="button" disabled={isPending} onClick={() => void send(true)} className={AUTH_LINK}>
            Trimite din nou
          </button>
        </p>
      </div>
    )
  }

  return (
    <>
      <Link
        to="/login"
        className="animate-fade-slide-in mb-[18px] inline-flex items-center gap-1 text-[13px] font-semibold text-ink-muted no-underline hover:text-ink"
      >
        <ICONS.chevronLeft size={14} aria-hidden="true" />
        Înapoi
      </Link>
      <AuthHeading title="Resetează parola" subtitle="Îți trimitem pe email un link cu care îți alegi o parolă nouă." />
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
        <button type="submit" disabled={isPending} className={`${AUTH_SUBMIT} animate-fade-slide-in`} style={{ animationDelay: '110ms' }}>
          {isPending ? <span className="loading loading-spinner loading-sm" /> : 'Trimite linkul'}
        </button>
      </form>
    </>
  )
}
