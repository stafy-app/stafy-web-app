import { ICONS } from '@stafy/lib/icons'
import { showToast } from '@stafy/lib/toast'
import { useProfile } from '@stafy/hooks/useProfile'
import { useSendPasswordResetEmail } from '@stafy/hooks/useSendPasswordResetEmail'
import { useDeleteAccount } from '@stafy/features/settings/hooks/useDataErasure'
import { BTN_SOFT } from '@stafy/features/settings/components/buttons'
import { DangerCard, SettingsRow, SettingsRows } from '@stafy/features/settings/components/SettingsCard'

export function SecuritySettings() {
  const { data: profile } = useProfile()
  const reset = useSendPasswordResetEmail()
  const deleteAccount = useDeleteAccount()
  const canReset = profile?.auth_provider === 'email_password'

  async function send() {
    if (!profile?.email) return
    try {
      await reset.mutateAsync(profile.email)
      showToast('Ți-am trimis un email pentru resetarea parolei.')
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Nu am putut trimite emailul.', { tone: 'danger' })
    }
  }

  return (
    <>
      <SettingsRows>
        <SettingsRow
          title="Parolă"
          tip="Primești pe email un link cu care îți setezi o parolă nouă."
          sub={canReset ? undefined : 'Te conectezi cu un cont extern, așa că parola o schimbi de acolo.'}
          action={
            canReset ? (
              <button type="button" className={BTN_SOFT} disabled={reset.isPending} onClick={() => void send()}>
                {reset.isPending ? <span className="loading loading-spinner loading-xs" /> : <ICONS.mail className="size-3.5" />}
                Resetează parola
              </button>
            ) : undefined
          }
        />
      </SettingsRows>
      <DangerCard
        title="Șterge contul"
        tip="Se șterg contul, pontajele, tarifele și bonusurile tale, din toate firmele. Dacă ai o echipă, golește întâi datele companiei."
        description="Contul tău și toate datele tale se șterg definitiv. Acțiunea nu poate fi anulată."
        label="Șterge contul"
        onConfirm={() => deleteAccount.mutate()}
      />
    </>
  )
}
