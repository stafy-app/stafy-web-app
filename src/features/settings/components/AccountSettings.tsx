import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import type { UserOut } from '@stafy/api/generated/endpoints/index.schemas'
import { ICONS } from '@stafy/lib/icons'
import { showToast } from '@stafy/lib/toast'
import { useAuth } from '@stafy/hooks/useAuth'
import { useProfile } from '@stafy/hooks/useProfile'
import { useUpdateAccount } from '@stafy/features/settings/hooks/useAccountSettings'
import { isCompanyManager } from '@stafy/utils/companyRole'
import { BTN_GHOST, BTN_PRIMARY, BTN_SOFT } from '@stafy/components/ui/buttons'
import { Field, INPUT } from '@stafy/components/ui/Field'
import { SettingsCard, SettingsRow, SettingsRows } from '@stafy/features/settings/components/SettingsCard'
import { ThemeTiles } from '@stafy/features/settings/components/ThemeTiles'
import { useInstall } from '@stafy/features/pwa-install/installEnv'
import { useOpenInstallSheet } from '@stafy/features/pwa-install/hooks/useOpenInstallSheet'
import { EffectsSetting } from '@stafy/features/settings/components/EffectsSetting'

/** `personal`: shown from the personal shell, so the Spațiu row leads to the company instead. */
export function AccountSettings({ personal = false }: { personal?: boolean }) {
  const { data: profile } = useProfile()
  if (!profile) return null
  return <AccountCards key={profile.id} profile={profile} personal={personal} />
}

function AccountCards({ profile, personal }: { profile: UserOut; personal: boolean }) {
  const navigate = useNavigate()
  const { installed } = useInstall()
  const openInstall = useOpenInstallSheet()
  const { logout } = useAuth()
  const update = useUpdateAccount()
  const [first, setFirst] = useState(profile.first_name ?? '')
  const [last, setLast] = useState(profile.last_name ?? '')
  const dirty = first !== (profile.first_name ?? '') || last !== (profile.last_name ?? '')
  const valid = first.trim() !== '' && last.trim() !== ''
  const canSwitch = isCompanyManager(profile.role) || profile.role === 'admin'

  async function save() {
    if (!dirty || !valid || update.isPending) return
    try {
      await update.mutateAsync({ first_name: first.trim(), last_name: last.trim() })
      showToast('Modificările au fost salvate.')
    } catch {
      showToast('Nu am putut salva modificările.', { tone: 'danger' })
    }
  }

  return (
    <>
      <SettingsCard
        title="Date personale"
        tip="Numele apare pe pontaje, în rapoarte și în Audit."
        footer={
          <>
            {dirty && (
              <button
                type="button"
                className={BTN_GHOST}
                onClick={() => {
                  setFirst(profile.first_name ?? '')
                  setLast(profile.last_name ?? '')
                }}
              >
                Renunță
              </button>
            )}
            <button type="button" className={BTN_PRIMARY} disabled={!dirty || !valid || update.isPending} onClick={() => void save()}>
              {update.isPending && <span className="loading loading-spinner loading-xs" />}
              Salvează
            </button>
          </>
        }
      >
        <form
          className="grid gap-5 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault()
            void save()
          }}
        >
          <Field id="acc-first" label="Prenume">
            <input id="acc-first" className={INPUT} maxLength={32} value={first} onChange={(e) => setFirst(e.target.value)} />
          </Field>
          <Field id="acc-last" label="Nume">
            <input id="acc-last" className={INPUT} maxLength={32} value={last} onChange={(e) => setLast(e.target.value)} />
          </Field>
          <Field id="acc-email" label="Email" tip="Emailul nu se poate schimba de aici.">
            <input id="acc-email" className={`${INPUT} text-ink-muted`} value={profile.email ?? ''} readOnly />
          </Field>
          <button type="submit" hidden />
        </form>
      </SettingsCard>

      <SettingsCard title="Temă" tip="Cum arată Stafy pe acest dispozitiv. „Sistem” urmează setarea calculatorului.">
        <ThemeTiles />
      </SettingsCard>

      <EffectsSetting />

      <SettingsRows>
        {canSwitch && (
          <SettingsRow
            title="Spațiu"
            tip="Treci între spațiul companiei (echipă, tarife, rapoarte) și spațiul tău personal (pontajele tale)."
            sub={`Acum: ${personal ? 'Personal' : 'Companie'}`}
            action={
              <button
                type="button"
                className={BTN_SOFT}
                onClick={() => {
                  void navigate({ to: personal ? '/' : '/me' })
                }}
              >
                {personal ? 'Treci la Companie' : 'Treci la Personal'}
                <ICONS.chevronRight className="size-3.5" />
              </button>
            }
          />
        )}
        <SettingsRow
          title="Aplicație"
          tip="Stafy se poate instala pe ecranul principal sau în calculator și se deschide ca o aplicație, fără bara browserului."
          sub={installed ? 'Instalată pe acest dispozitiv' : 'Pe ecranul principal sau în calculator'}
          action={
            !installed && (
              <button type="button" className={BTN_SOFT} onClick={openInstall}>
                <ICONS.download className="size-3.5" />
                Instalează
              </button>
            )
          }
        />
        <SettingsRow
          title="Sesiune"
          sub={
            <>
              Conectat ca {profile.email} · <span className="font-mono">v{__APP_VERSION__}</span>
            </>
          }
          action={
            <button type="button" className={BTN_SOFT} onClick={() => void logout()}>
              <ICONS.logout className="size-3.5" />
              Deconectează-te
            </button>
          }
        />
      </SettingsRows>
    </>
  )
}
