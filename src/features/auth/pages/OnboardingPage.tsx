import { useState, type FormEvent } from 'react'
import { AuthCard } from '@stafy/features/auth/components/AuthCard'
import { AuthError } from '@stafy/features/auth/components/AuthError'
import { AuthField } from '@stafy/features/auth/components/AuthField'
import { AUTH_LINK } from '@stafy/features/auth/components/authStyles'
import { useProfile } from '@stafy/hooks/useProfile'
import { ICONS } from '@stafy/lib/icons'
import { getFullName } from '@stafy/utils/initials'
import { AUTH_SUBMIT } from '@stafy/features/auth/components/authStyles'
import { useCompleteOnboarding } from '@stafy/features/auth/hooks/useCompleteOnboarding'
import { useMyInvitations } from '@stafy/features/invitations/hooks/useInvitations'
import { IncomingInvitations } from '@stafy/features/invitations/components/IncomingInvitations'
import { FormSkeleton } from '@stafy/components/ui/Skeleton'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'
import { getErrorMessage } from '@stafy/services/apiErrors'

export default function OnboardingPage() {
  const { mutateAsync, isPending } = useCompleteOnboarding()
  const invitationsQuery = useMyInvitations()
  const { data: invitationsData } = invitationsQuery
  const hasInvitations = (invitationsData?.data ?? []).length > 0
  // With a pending invitation the company form stays hidden until the person
  // explicitly asks to create their own company.
  const [wantsOwnCompany, setWantsOwnCompany] = useState(false)
  const showForm = !!invitationsData && (!hasInvitations || wantsOwnCompany)

  const [organizationName, setOrganizationName] = useState('')
  const [city, setCity] = useState('')
  const [address, setAddress] = useState('')
  const { data: profile } = useProfile()
  const firstName = profile?.first_name?.trim()
  const myName = profile ? `Spațiu - ${getFullName(profile)}` : ''
  const canSubmit = organizationName.trim().length > 1 && city.trim().length > 1
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)

    try {
      await mutateAsync({
        organization_name: organizationName.trim(),
        city: city.trim(),
        address: address.trim() || undefined,
      })
    } catch {
      setError('Nu am putut salva datele. Încearcă din nou.')
    }
  }

  return (
    <div className="flex w-full max-w-[480px] flex-col gap-4">
      {/* An invited person must be able to accept before being asked to create a company:
          accepting makes the inviting company their active one, which ends this onboarding. */}
      <IncomingInvitations showQueryFeedback={false} />
      {invitationsQuery.isLoading && <FormSkeleton label="Se verifică invitațiile primite…" />}
      {invitationsQuery.isError && (
        <QueryFeedback
          kind={invitationsData ? 'warning' : 'error'}
          message={invitationsData
            ? 'Nu am putut actualiza invitațiile. Sunt afișate ultimele date încărcate.'
            : getErrorMessage(invitationsQuery.error, 'Nu am putut verifica invitațiile primite.')}
          onRetry={() => void invitationsQuery.refetch()}
          isRetrying={invitationsQuery.isFetching}
        />
      )}
      {hasInvitations && !wantsOwnCompany && (
        <p className="text-center text-[13px] text-[var(--color-ink-muted)]">
          Acceptă invitația de mai sus ca să intri direct în echipă.{' '}
          <button
            type="button"
            onClick={() => setWantsOwnCompany(true)}
            className="underline underline-offset-2 hover:text-[var(--color-ink)]"
          >
            Vreau să-mi creez propria companie
          </button>
        </p>
      )}
      {showForm && <AuthCard
        eyebrow={
          <div className="animate-fade-slide-in mb-3 flex items-center gap-2 text-xs font-semibold text-ink-muted">
            <span className="inline-flex items-center gap-1.5 text-success">
              <ICONS.check size={13} aria-hidden="true" />
              Cont creat
            </span>
            <span className="h-px w-[18px] bg-line" />
            <span className="text-ink">Spațiul tău</span>
          </div>
        }
        title={`Salut${firstName ? `, ${firstName}` : ''}! Cum se numește spațiul tău?`}
        subtitle="Aici îți inviți echipa și ții pontajele. Tu ești administratorul lui."
        widthClass="max-w-[480px]"
      >
        {error && <AuthError message={error} />}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <AuthField
            label="Nume companie sau spațiu de lucru"
            type="text"
            required
            autoFocus
            autoComplete="organization"
            value={organizationName}
            onChange={(event) => setOrganizationName(event.target.value)}
            placeholder="ex. Atelierul Popescu"
            delay={60}
          />

          {/* No company? A name is enough; nothing is verified. */}
          <div
            className="animate-fade-slide-in -mt-1.5 flex items-start gap-2.5 rounded-xl bg-surface-2 px-3 py-2.5 text-xs leading-normal text-ink-soft"
            style={{ animationDelay: '90ms' }}
          >
            <ICONS.info size={14} aria-hidden="true" className="mt-0.5 flex-none text-ink-muted" />
            <span className="flex-1">
              Nu ai firmă sau îl folosești doar pentru tine? Pune-ți numele. E doar o denumire pentru spațiul tău, nu
              verificăm date despre companie.
              {myName && organizationName.trim() !== myName && (
                <>
                  {' '}
                  <button type="button" onClick={() => setOrganizationName(myName)} className={AUTH_LINK}>
                    Folosește „{myName}”
                  </button>
                </>
              )}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-[1fr_1.4fr] sm:gap-3">
            <AuthField
              label="Oraș"
              type="text"
              required
              autoComplete="address-level2"
              value={city}
              onChange={(event) => setCity(event.target.value)}
              placeholder="București"
              delay={120}
            />
            <AuthField
              label={
                <>
                  Adresă <span className="font-normal text-ink-muted">· opțional</span>
                </>
              }
              type="text"
              autoComplete="street-address"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="Str. Exemplu 10"
              delay={150}
            />
          </div>

          <p className="text-xs text-ink-muted">Apar pe rapoartele lunare. Le poți schimba oricând din Setări.</p>

          <button
            type="submit"
            disabled={isPending || !canSubmit}
            className={`${AUTH_SUBMIT} animate-fade-slide-in`}
            style={{ animationDelay: '180ms' }}
          >
            {isPending ? <span className="loading loading-spinner loading-sm" /> : 'Intră în Stafy'}
          </button>
        </form>
      </AuthCard>}
    </div>
  )
}
