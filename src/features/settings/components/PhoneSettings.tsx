import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { Sheet } from '@stafy/components/ui/Sheet'
import { Segmented } from '@stafy/components/ui/Segmented'
import { INPUT } from '@stafy/components/ui/Field'
import { CARD } from '@stafy/components/ui/Card'
import { SubscriptionSection } from '@stafy/features/subscription/components/SubscriptionSection'
import { ICONS } from '@stafy/lib/icons'
import { showToast } from '@stafy/lib/toast'
import { useAuth } from '@stafy/hooks/useAuth'
import { useProfile } from '@stafy/hooks/useProfile'
import { useTheme } from '@stafy/hooks/useTheme'
import { useUpdateAccount } from '@stafy/features/settings/hooks/useAccountSettings'
import { useCompany, useUpdateCompany } from '@stafy/features/company-settings/hooks/useCompanySettings'
import { useActivities } from '@stafy/features/company-settings/hooks/useActivities'
import { useSendPasswordResetEmail } from '@stafy/hooks/useSendPasswordResetEmail'
import { getCodedErrorMessage } from '@stafy/services/apiErrors'
import { isCompanyManager } from '@stafy/utils/companyRole'
import { getFullName, getInitials } from '@stafy/utils/initials'
import { ActivitiesList } from '@stafy/features/settings/components/ActivitiesList'
import { EffectsSetting } from '@stafy/features/settings/components/EffectsSetting'
import { useDeleteAccount, useDeleteCompanyData } from '@stafy/features/settings/hooks/useDataErasure'
import { useInstall } from '@stafy/features/pwa-install/installEnv'
import { useOpenInstallSheet } from '@stafy/features/pwa-install/hooks/useOpenInstallSheet'
import { startTour } from '@stafy/features/tour/tourStore'
import { BTN_DANGER, BTN_PRIMARY } from '@stafy/components/ui/buttons'

const { chevronRight: Chevron } = ICONS
const ROW = 'flex min-h-[52px] w-full items-center gap-3 border-0 bg-transparent px-4 text-left text-[15px] text-ink'

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="m-0 mb-2 px-1 text-[15px] font-bold tracking-[-0.01em] text-ink">{title}</h2>
      <div className={`${CARD} divide-y divide-line-soft overflow-hidden`}>{children}</div>
    </section>
  )
}

function Row({ icon, label, value, sub, onClick, danger }: { icon?: ReactNode; label: string; value?: string; sub?: string; onClick?: () => void; danger?: boolean }) {
  const inner = (
    <>
      {icon && <span className={`flex ${danger ? 'text-error' : 'text-ink-soft'}`}>{icon}</span>}
      <span className={`min-w-0 flex-1 ${danger ? 'font-medium text-error' : ''}`}>
        <span className="block font-medium">{label}</span>
        {sub && <span className="mt-0.5 block text-[13px] text-ink-muted">{sub}</span>}
      </span>
      {value && <span className="max-w-[55%] truncate text-[14px] text-ink-muted">{value}</span>}
      {onClick && !danger && <Chevron aria-hidden className="size-4 flex-shrink-0 text-ink-muted" />}
    </>
  )
  return onClick ? (
    <button type="button" onClick={onClick} className={`${ROW} cursor-pointer py-2.5 active:bg-ink/[0.06]`}>
      {inner}
    </button>
  ) : (
    <div className={ROW}>{inner}</div>
  )
}

type Edit = { kind: 'account'; key: 'first' | 'last'; label: string } | { kind: 'company'; key: 'name' | 'city' | 'address'; label: string }
type Erase = 'account' | 'company'

/** Phone Setări / Profil: grouped rows, each editable one opens a sheet (as in the prototype). */
export function PhoneSettings({ personal }: { personal: boolean }) {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const { data: profile } = useProfile()
  const company = useCompany().data
  const activities = useActivities().data?.data
  const { preference, setPreference } = useTheme()
  const { installed } = useInstall()
  const openInstall = useOpenInstallSheet()
  const updateAccount = useUpdateAccount()
  const updateCompany = useUpdateCompany()
  const reset = useSendPasswordResetEmail()
  const deleteAccount = useDeleteAccount()
  const deleteData = useDeleteCompanyData()
  const [edit, setEdit] = useState<Edit | null>(null)
  const [draft, setDraft] = useState('')
  const [list, setList] = useState(false)
  const [erase, setErase] = useState<Erase | null>(null)
  const [confirm, setConfirm] = useState('')
  const [last, setLast] = useState<Edit | null>(null)
  if (edit && edit !== last) setLast(edit)
  const [lastErase, setLastErase] = useState<Erase>('account')
  if (erase && erase !== lastErase) setLastErase(erase)

  if (!profile) return null
  const canSwitch = isCompanyManager(profile.role) || profile.role === 'admin'
  const isOwn = profile.is_own_company !== false
  const canReset = profile.auth_provider === 'email_password'
  const value = (e: Edit) =>
    e.kind === 'account' ? (e.key === 'first' ? profile.first_name : profile.last_name) ?? '' : (company?.[e.key === 'name' ? 'name' : e.key] ?? '')

  function open(e: Edit) {
    setDraft(value(e))
    setEdit(e)
  }

  async function save() {
    if (!edit) return
    const v = draft.trim()
    const required = edit.kind === 'account' || edit.key === 'name' || edit.key === 'city'
    if (required && !v) return
    try {
      if (edit.kind === 'account') {
        await updateAccount.mutateAsync({
          first_name: edit.key === 'first' ? v : (profile?.first_name ?? ''),
          last_name: edit.key === 'last' ? v : (profile?.last_name ?? ''),
        })
        showToast('Modificările au fost salvate.')
      } else if (company) {
        await updateCompany.mutateAsync({
          name: edit.key === 'name' ? v : (company.name ?? ''),
          city: edit.key === 'city' ? v : (company.city ?? ''),
          address: (edit.key === 'address' ? v : (company.address ?? '')) || undefined,
        })
        showToast('Datele companiei au fost salvate.')
      }
      setEdit(null)
    } catch (error) {
      showToast(getCodedErrorMessage(error, 'Nu am putut salva modificările.'), { tone: 'danger' })
    }
  }

  async function sendReset() {
    if (!profile?.email) return
    try {
      await reset.mutateAsync(profile.email)
      showToast('Ți-am trimis un email pentru resetarea parolei.')
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Nu am putut trimite emailul.', { tone: 'danger' })
    }
  }

  const editable = (e: Edit, v: string | undefined, empty = 'Adaugă') => (
    <Row label={e.label} value={v || empty} onClick={() => open(e)} />
  )
  const saving = updateAccount.isPending || updateCompany.isPending
  const eraseLabel = lastErase === 'company' ? 'Șterge datele companiei' : 'Șterge contul'
  const eraseText =
    lastErase === 'company'
      ? 'Echipa, tarifele și toate pontajele făcute în firmă se șterg definitiv. Acțiunea nu poate fi anulată.'
      : 'Contul tău și toate datele tale se șterg definitiv. Acțiunea nu poate fi anulată.'

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3.5 px-1 pt-1">
        <span className="flex size-14 flex-shrink-0 items-center justify-center rounded-full bg-primary-soft text-[20px] font-bold text-primary-text">
          {getInitials(profile.first_name, profile.last_name)}
        </span>
        <div className="min-w-0">
          <div className="truncate text-[18px] font-bold text-ink">{getFullName(profile)}</div>
          <div className="truncate text-[13px] text-ink-muted">{profile.email}</div>
        </div>
      </div>

      {canSwitch && (
        <button
          type="button"
          onClick={() => void navigate({ to: personal ? '/' : '/me' })}
          className={`${CARD} flex min-h-16 w-full cursor-pointer items-center gap-3.5 px-4 py-3 text-left`}
        >
          <span className="flex size-10 flex-shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-text">
            {personal ? <ICONS.building className="size-5" /> : <ICONS.home className="size-5" />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-bold text-ink">{personal ? 'Treci la Companie' : 'Treci la Personal'}</span>
            <span className="mt-0.5 block text-[13px] text-ink-muted">{personal ? 'Echipa, invitațiile și rapoartele' : 'Pontajele, tarifele și istoricul tău'}</span>
          </span>
          <Chevron aria-hidden className="size-[18px] text-ink-muted" />
        </button>
      )}

      {company && (
        <Group title="Companie">
          {personal || !isOwn ? (
            <Row label="Nume companie" value={company.name ?? ''} />
          ) : (
            <>
              {editable({ kind: 'company', key: 'name', label: 'Nume companie' }, company.name ?? '')}
              {editable({ kind: 'company', key: 'city', label: 'Oraș' }, company.city ?? '')}
              {editable({ kind: 'company', key: 'address', label: 'Adresă' }, company.address ?? '')}
            </>
          )}
        </Group>
      )}

      {!personal && (
        <Group title="Echipă">
          <Row icon={<ICONS.tags className="size-[18px]" />} label="Activități" value={activities ? String(activities.length) : ''} onClick={() => setList(true)} />
          <Link to="/audit" className={`${ROW} no-underline active:bg-ink/[0.06]`}>
            <span className="flex text-ink-soft">
              <ICONS.history className="size-[18px]" />
            </span>
            <span className="flex-1 font-medium">Audit</span>
            <span className="text-[14px] text-ink-muted">Jurnal de acțiuni</span>
            <Chevron aria-hidden className="size-4 flex-shrink-0 text-ink-muted" />
          </Link>
        </Group>
      )}

      <Group title="Cont">
        {editable({ kind: 'account', key: 'first', label: 'Prenume' }, profile.first_name ?? '')}
        {editable({ kind: 'account', key: 'last', label: 'Nume' }, profile.last_name ?? '')}
        <Row label="Email" value={profile.email ?? ''} />
      </Group>

      <section>
        <h2 className="m-0 mb-2 px-1 text-[15px] font-bold tracking-[-0.01em] text-ink">Aspect</h2>
        <div className={`${CARD} p-3`}>
          <Segmented
            full
            label="Temă"
            value={preference}
            onChange={(v) => setPreference(v)}
            options={[
              { value: 'light', label: 'Luminos' },
              { value: 'dark', label: 'Întunecat' },
              { value: 'system', label: 'Sistem' },
            ]}
          />
        </div>
      </section>

      <EffectsSetting />

      {!personal && isCompanyManager(profile.role) && (
        <section>
          <h2 className="m-0 mb-2 px-1 text-[15px] font-bold tracking-[-0.01em] text-ink">Abonament</h2>
          <div className={`${CARD} p-4`}>
            <SubscriptionSection />
          </div>
        </section>
      )}

      <Group title="Aplicație">
        {!installed && <Row icon={<ICONS.download className="size-[18px]" />} label="Instalează aplicația" sub="Pe ecranul principal sau în calculator" onClick={openInstall} />}
        <Row icon={<ICONS.compass className="size-[18px]" />} label="Tur ghidat" sub="Un tur scurt prin pagini" onClick={() => startTour(personal ? 'personal' : 'company')} />
      </Group>

      <Group title="Securitate">
        {canReset && <Row icon={<ICONS.mail className="size-[18px]" />} label="Trimite link de resetare a parolei" onClick={() => void sendReset()} />}
        <Row icon={<ICONS.trash className="size-[18px]" />} label="Șterge contul" danger onClick={() => setErase('account')} />
        {!personal && isOwn && <Row icon={<ICONS.building className="size-[18px]" />} label="Șterge datele companiei" danger onClick={() => setErase('company')} />}
      </Group>

      <div className="mt-1 flex flex-col gap-2.5">
        <button
          type="button"
          onClick={() => void logout()}
          className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-surface text-[15px] font-semibold text-error"
        >
          <ICONS.logout className="size-[18px]" />
          Deconectează-te
        </button>
        <div className="text-center text-xs text-ink-muted">
          Versiunea aplicației <span className="font-mono">v{__APP_VERSION__}</span>
        </div>
      </div>

      <Sheet
        open={edit !== null}
        onClose={() => setEdit(null)}
        title={last ? `Editează ${last.label.toLowerCase()}` : ''}
        footer={
          <button type="button" className={`${BTN_PRIMARY} h-11 w-full`} disabled={saving || (last?.kind === 'account' || last?.key === 'name' || last?.key === 'city' ? !draft.trim() : false)} onClick={() => void save()}>
            {saving && <span className="loading loading-spinner loading-xs" />}
            Salvează
          </button>
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            void save()
          }}
        >
          <label htmlFor="ph-edit" className="mb-1.5 block text-xs font-semibold text-ink-soft">
            {last?.label}
          </label>
          <input id="ph-edit" autoFocus className={`${INPUT} h-11`} maxLength={last?.kind === 'account' ? 32 : 120} value={draft} onChange={(e) => setDraft(e.target.value)} />
        </form>
      </Sheet>

      <Sheet open={list} onClose={() => setList(false)} tall title="Activități">
        <ActivitiesList />
      </Sheet>

      <Sheet
        open={erase !== null}
        onClose={() => {
          setErase(null)
          setConfirm('')
        }}
        title={eraseLabel}
        footer={
          <button
            type="button"
            className={`${BTN_DANGER} h-11 w-full`}
            disabled={confirm.trim().toUpperCase() !== 'ȘTERGE'}
            onClick={() => {
              setConfirm('')
              setErase(null)
              if (lastErase === 'company') deleteData.mutate()
              else deleteAccount.mutate()
            }}
          >
            {eraseLabel}
          </button>
        }
      >
        <p className="m-0 mb-4 text-[14px] text-ink-muted">{eraseText}</p>
        <label htmlFor="ph-confirm" className="mb-1.5 block text-xs font-semibold text-ink-soft">
          Scrie ȘTERGE ca să confirmi.
        </label>
        <input id="ph-confirm" className={`${INPUT} h-11`} placeholder="ȘTERGE" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      </Sheet>
    </div>
  )
}
