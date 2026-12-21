import { useState } from 'react'
import type { CompanyOut } from '@stafy/api/generated/endpoints/index.schemas'
import { FormSkeleton } from '@stafy/components/ui/Skeleton'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'
import { useCompany, useUpdateCompany } from '@stafy/features/company-settings/hooks/useCompanySettings'
import { useDeleteCompanyData } from '@stafy/features/settings/hooks/useDataErasure'
import { useProfile } from '@stafy/hooks/useProfile'
import { showToast } from '@stafy/lib/toast'
import { getCodedErrorMessage, getErrorMessage } from '@stafy/services/apiErrors'
import { BTN_GHOST, BTN_PRIMARY } from '@stafy/components/ui/buttons'
import { Field, INPUT } from '@stafy/components/ui/Field'
import { DangerCard, SettingsCard } from '@stafy/features/settings/components/SettingsCard'

export function CompanySettings() {
  const { data: profile } = useProfile()
  const query = useCompany()
  const deleteData = useDeleteCompanyData()
  const company = query.data
  if (!profile) return null
  if (query.isLoading) return <FormSkeleton label="Se încarcă datele companiei…" />
  if (query.isError && !company)
    return <QueryFeedback kind="error" message={getErrorMessage(query.error, 'Nu am putut încărca datele companiei.')} onRetry={() => void query.refetch()} isRetrying={query.isFetching} />
  if (!company) return null
  const isOwn = profile.is_own_company !== false
  return (
    <>
      <CompanyForm key={company.id} company={company} isOwn={isOwn} />
      {isOwn && (
        <DangerCard
          title="Șterge datele companiei"
          tip="Se șterg datele din firmă, adică firma se golește: echipa e scoasă, iar activitățile, tarifele, pontajele făcute în firmă, bonusurile, istoricul și invitațiile dispar. Contul tău și numele companiei rămân. Pontajele membrilor din propriul lor spațiu nu se ating."
          description="Echipa, tarifele și toate pontajele făcute în firmă se șterg definitiv. Acțiunea nu poate fi anulată."
          label="Șterge datele companiei"
          onConfirm={() => deleteData.mutate()}
        />
      )}
    </>
  )
}

function CompanyForm({ company, isOwn }: { company: CompanyOut; isOwn: boolean }) {
  const update = useUpdateCompany()
  const saved = { name: company.name ?? '', city: company.city ?? '', address: company.address ?? '' }
  const [form, setForm] = useState(saved)
  const dirty = form.name !== saved.name || form.city !== saved.city || form.address !== saved.address
  const valid = form.name.trim() !== '' && form.city.trim() !== ''

  async function save() {
    if (!dirty || !valid || update.isPending) return
    try {
      await update.mutateAsync({ name: form.name.trim(), city: form.city.trim(), address: form.address.trim() || undefined })
      showToast('Datele companiei au fost salvate.')
    } catch (error) {
      showToast(getCodedErrorMessage(error, 'Nu am putut salva modificările.'), { tone: 'danger' })
    }
  }

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value })

  return (
    <SettingsCard
      title="Date companie"
      tip={isOwn ? 'Apar în antetul rapoartelor PDF.' : 'Faci parte din compania altcuiva. Doar owner-ul ei îi poate schimba datele.'}
      footer={
        isOwn ? (
          <>
            {dirty && (
              <button type="button" className={BTN_GHOST} onClick={() => setForm(saved)}>
                Renunță
              </button>
            )}
            <button type="button" className={BTN_PRIMARY} disabled={!dirty || !valid || update.isPending} onClick={() => void save()}>
              {update.isPending && <span className="loading loading-spinner loading-xs" />}
              Salvează
            </button>
          </>
        ) : undefined
      }
    >
      <form
        className="grid gap-5"
        onSubmit={(e) => {
          e.preventDefault()
          void save()
        }}
      >
        <Field id="co-name" label="Nume companie">
          <input id="co-name" className={INPUT} disabled={!isOwn} value={form.name} onChange={set('name')} />
        </Field>
        <Field id="co-city" label="Oraș">
          <input id="co-city" className={INPUT} disabled={!isOwn} placeholder="ex. București" value={form.city} onChange={set('city')} />
        </Field>
        <Field id="co-address" label="Adresă">
          <input id="co-address" className={INPUT} disabled={!isOwn} placeholder="Strada, număr, cod poștal" value={form.address} onChange={set('address')} />
        </Field>
        <button type="submit" hidden />
      </form>
    </SettingsCard>
  )
}
