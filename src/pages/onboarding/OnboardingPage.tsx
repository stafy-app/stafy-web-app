import { useState, type FormEvent } from 'react'
import { AuthCard } from '@stafy/components/auth/AuthCard'
import { AuthError } from '@stafy/components/auth/AuthError'
import { AuthField } from '@stafy/components/auth/AuthField'
import { AUTH_LEGEND, AUTH_SELECT, AUTH_SUBMIT } from '@stafy/components/auth/authStyles'
import { useCompleteOnboarding } from '@stafy/hooks/useCompleteOnboarding'
import { useCompanyJobTitles } from '@stafy/hooks/useCompanyJobTitles'
import { useMyInvitations } from '@stafy/features/invitations/hooks/useInvitations'
import { IncomingInvitations } from '@stafy/features/invitations/components/IncomingInvitations'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'
import { getErrorMessage } from '@stafy/services/apiErrors'

const OTHER_VALUE = '__other__'

export default function OnboardingPage() {
  const { mutateAsync, isPending } = useCompleteOnboarding()
  const jobTitlesQuery = useCompanyJobTitles()
  const { data: jobTitlesData } = jobTitlesQuery
  const jobTitles = jobTitlesData?.data ?? []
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
  // '' means "no explicit choice yet" — falls back to the first fetched option
  // below rather than being synced via an effect.
  const [jobTitleSelection, setJobTitleSelection] = useState('')
  const [customJobTitle, setCustomJobTitle] = useState('')
  const [error, setError] = useState<string | null>(null)

  const selectedJobTitle = jobTitleSelection || jobTitles[0]?.label || ''
  const isOtherJobTitle = selectedJobTitle === OTHER_VALUE

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)

    const jobTitle = isOtherJobTitle ? customJobTitle.trim() : selectedJobTitle
    if (!jobTitle) {
      setError('Scrie ce funcție ai în organizație.')
      return
    }

    try {
      await mutateAsync({
        organization_name: organizationName,
        city,
        address,
        job_title: jobTitle,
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
      {invitationsQuery.isLoading && (
        <QueryFeedback kind="loading" message="Se verifică invitațiile primite…" />
      )}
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
      {jobTitlesQuery.isLoading && (
        <QueryFeedback kind="loading" message="Se încarcă lista funcțiilor…" />
      )}
      {jobTitlesQuery.isError && (
        <QueryFeedback
          kind={jobTitlesData ? 'warning' : 'error'}
          message={jobTitlesData
            ? 'Nu am putut actualiza funcțiile. Sunt afișate ultimele date încărcate.'
            : getErrorMessage(jobTitlesQuery.error, 'Nu am putut încărca funcțiile. Poți alege „Altceva”.')}
          onRetry={() => void jobTitlesQuery.refetch()}
          isRetrying={jobTitlesQuery.isFetching}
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
        title="Completează profilul companiei"
        subtitle="Spune-ne câteva lucruri despre organizația ta."
        widthClass="max-w-[480px]"
      >
        {error && <AuthError message={error} />}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <AuthField
            label="Numele organizației"
            type="text"
            required
            value={organizationName}
            onChange={(event) => setOrganizationName(event.target.value)}
            placeholder="Numele organizației"
            delay={60}
          />

          <div className="grid gap-5 sm:grid-cols-2 sm:gap-3">
            <AuthField
              label="Oraș"
              type="text"
              required
              value={city}
              onChange={(event) => setCity(event.target.value)}
              placeholder="Orașul"
              delay={100}
            />
            <AuthField
              label="Adresă"
              type="text"
              required
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="Strada și numărul"
              delay={130}
            />
          </div>

          <fieldset className="fieldset animate-fade-slide-in" style={{ animationDelay: '170ms' }}>
            <legend className={AUTH_LEGEND}>Funcția ta în organizație</legend>
            <select
              value={selectedJobTitle}
              onChange={(event) => setJobTitleSelection(event.target.value)}
              className={AUTH_SELECT}
              disabled={jobTitlesQuery.isLoading}
            >
              {jobTitles.map((jobTitle) => (
                <option key={jobTitle.id} value={jobTitle.label}>
                  {jobTitle.label}
                </option>
              ))}
              <option value={OTHER_VALUE}>Altceva</option>
            </select>
          </fieldset>

          {isOtherJobTitle && (
            <AuthField
              label="Specifică funcția"
              type="text"
              required
              value={customJobTitle}
              onChange={(event) => setCustomJobTitle(event.target.value)}
              placeholder="Funcția ta"
              delay={0}
            />
          )}

          <button
            type="submit"
            disabled={isPending}
            className={`${AUTH_SUBMIT} animate-fade-slide-in`}
            style={{ animationDelay: '210ms' }}
          >
            {isPending ? <span className="loading loading-spinner loading-sm" /> : 'Continuă'}
          </button>
        </form>
      </AuthCard>}
    </div>
  )
}
