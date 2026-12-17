import { useNavigate } from '@tanstack/react-router'
import { type ReactNode } from 'react'
import { Sheet } from '@stafy/components/ui/Sheet'
import { ICONS } from '@stafy/lib/icons'
import { useAuth } from '@stafy/hooks/useAuth'
import { useProfile } from '@stafy/hooks/useProfile'
import { isCompanyManager } from '@stafy/utils/companyRole'
import { getFullName, getInitials } from '@stafy/utils/initials'
import { workspaceOf } from '@stafy/utils/workspaceMode'
import { DayNightSwitch } from '@stafy/features/seasonal/components/DayNightSwitch'
import { startTour } from '@stafy/features/tour/tourStore'
import { useInstall } from '@stafy/features/pwa-install/installEnv'
import { useOpenInstallSheet } from '@stafy/features/pwa-install/hooks/useOpenInstallSheet'
import { FeedbackSheet } from '@stafy/features/feedback/components/FeedbackSheet'
import { useState } from 'react'

const { building: Building, home: Home, logout: LogOut, settings: Settings, shield: Shield, chevronRight: Chevron } = ICONS

const ROW = 'flex min-h-[52px] w-full cursor-pointer items-center gap-3 border-0 bg-transparent px-4 text-left text-[15px] font-medium text-ink active:bg-ink/[0.07]'
const GROUP = 'overflow-hidden rounded-[14px] bg-surface-2'
const SEP = <div aria-hidden className="ml-[45px] h-px bg-line-soft" />

function Row({ icon, label, onClick, danger }: { icon: ReactNode; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button type="button" onClick={onClick} className={`${ROW} ${danger ? 'text-error' : ''}`}>
      <span className={`flex ${danger ? '' : 'text-ink-soft'}`}>{icon}</span>
      <span className="flex-1">{label}</span>
      {!danger && <Chevron aria-hidden className="size-4 text-ink-muted" />}
    </button>
  )
}

/** Phone account sheet (the avatar in the top bar): what the sidebar's user menu holds on desktop. */
export function PhoneAccountSheet({ open, onClose, pathname }: { open: boolean; onClose: () => void; pathname: string }) {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const { data: profile } = useProfile()
  const { installed } = useInstall()
  const openInstall = useOpenInstallSheet()
  const [feedback, setFeedback] = useState({ key: 0, open: false })
  const mode = workspaceOf(pathname)
  const canSwitch = isCompanyManager(profile?.role) || profile?.role === 'admin'
  const go = (fn: () => void) => {
    onClose()
    setTimeout(fn, 0)
  }

  return (
    <>
      <Sheet open={open} onClose={onClose} title="Cont">
        <div className="flex flex-col gap-3.5 pt-0.5">
          <div className="flex items-center gap-3 px-0.5 pb-1">
            <span className="flex size-11 flex-shrink-0 items-center justify-center rounded-full bg-primary-soft text-[14px] font-bold text-primary-text">
              {getInitials(profile?.first_name, profile?.last_name)}
            </span>
            <div className="min-w-0">
              <div className="truncate text-base font-bold text-ink">{profile ? getFullName(profile) : ''}</div>
              <div className="truncate text-[13px] text-ink-muted">{profile?.email}</div>
            </div>
          </div>
          <div className={GROUP}>
            <Row icon={<Settings className="size-[18px]" />} label="Setări" onClick={() => go(() => void navigate({ to: mode === 'personal' ? '/me/profile' : '/settings' }))} />
            {canSwitch && (
              <>
                {SEP}
                <Row
                  icon={mode === 'personal' ? <Building className="size-[18px]" /> : <Home className="size-[18px]" />}
                  label={mode === 'personal' ? 'Treci la Companie' : 'Spațiul personal'}
                  onClick={() => go(() => void navigate({ to: mode === 'personal' ? '/' : '/me' }))}
                />
              </>
            )}
            {profile?.role === 'admin' && (
              <>
                {SEP}
                <Row icon={<Shield className="size-[18px]" />} label="Admin" onClick={() => go(() => void navigate({ to: '/admin' }))} />
              </>
            )}
            {SEP}
            <Row icon={<ICONS.compass className="size-[18px]" />} label="Tur ghidat" onClick={() => go(() => startTour(mode === 'personal' ? 'personal' : 'company'))} />
          </div>
          <div className={GROUP}>
            <div className="flex min-h-[52px] items-center gap-3 pl-4 pr-3">
              <span className="flex-1 text-[15px] font-medium text-ink">Temă</span>
              <DayNightSwitch area={mode} />
            </div>
            {SEP}
            <Row icon={<ICONS.mail className="size-[18px]" />} label="Trimite feedback" onClick={() => go(() => setFeedback((f) => ({ key: f.key + 1, open: true })))} />
            {!installed && (
              <>
                {SEP}
                <Row icon={<ICONS.download className="size-[18px]" />} label="Instalează aplicația" onClick={() => go(openInstall)} />
              </>
            )}
          </div>
          <div className={GROUP}>
            <Row icon={<LogOut className="size-[18px]" />} label="Deconectează-te" danger onClick={() => go(() => void logout())} />
          </div>
          <div className="text-center font-mono text-[11px] text-ink-muted">v{__APP_VERSION__}</div>
        </div>
      </Sheet>
      <FeedbackSheet key={feedback.key} open={feedback.open} onClose={() => setFeedback((f) => ({ ...f, open: false }))} />
    </>
  )
}
