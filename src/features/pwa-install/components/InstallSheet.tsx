import '@stafy/features/pwa-install/pwa-install.css'
import { useRef, useState, type ReactNode } from 'react'
import { Download, Info, Monitor, MoreVertical, PlusSquare, RefreshCw, Share, Smartphone, Zap, AppWindow } from 'lucide-react'
import { Sheet } from '@stafy/components/ui/Sheet'
import { BTN_GHOST, BTN_PRIMARY } from '@stafy/features/settings/components/buttons'
import logoMark from '@stafy/assets/stafy-icon.png'
import { detectBrowser, detectPlatform, runInstallPrompt, useInstall, type InstallPlatform } from '@stafy/features/pwa-install/installEnv'

/** A small key in running text, like the real browser button. */
function Key({ icon, children }: { icon?: ReactNode; children: ReactNode }) {
  return (
    <span className="mx-0.5 inline-flex items-center gap-1 whitespace-nowrap rounded-[7px] bg-surface px-1.5 py-px align-[-3px] text-[12.5px] font-semibold text-ink shadow-[inset_0_0_0_1px_var(--color-line),0_1px_0_var(--color-line)]">
      {icon && <span className="flex text-primary">{icon}</span>}
      {children}
    </span>
  )
}

const ICON = 'size-3.5'
type StepsKey = InstallPlatform | 'desktop-safari' | 'desktop-firefox'
const STEPS: Record<StepsKey, { note: string; steps: ReactNode[] }> = {
  ios: {
    note: 'Din Safari. În alte browsere de pe iPhone, deschide pagina întâi în Safari.',
    steps: [
      <>Apasă <Key icon={<Share className={ICON} />}>Partajează</Key> în bara de jos din Safari</>,
      <>Derulează și alege <Key icon={<PlusSquare className={ICON} />}>Adaugă pe ecranul principal</Key></>,
      <>Confirmă cu <Key>Adaugă</Key>, sus în dreapta</>,
    ],
  },
  android: {
    note: 'Din Chrome, Edge sau Samsung Internet.',
    steps: [
      <>Deschide meniul <Key icon={<MoreVertical className={ICON} />}>Meniu</Key> al browserului</>,
      <>Alege <Key icon={<PlusSquare className={ICON} />}>Instalează aplicația</Key></>,
      <>Confirmă cu <Key>Instalează</Key></>,
    ],
  },
  'desktop-safari': {
    note: 'Din Safari pe Mac (macOS Sonoma sau mai nou). Altfel, deschide Stafy în Chrome sau Edge.',
    steps: [
      <>Din bara de meniu alege <Key>Fișier</Key></>,
      <>Apasă <Key icon={<PlusSquare className={ICON} />}>Adaugă în Dock</Key></>,
      <>Confirmă cu <Key>Adaugă</Key></>,
    ],
  },
  'desktop-firefox': {
    note: 'Firefox nu poate instala aplicații pe calculator. Deschide Stafy în Chrome sau Edge și instalează de acolo.',
    steps: [],
  },
  desktop: {
    note: 'Din Chrome sau Edge.',
    steps: [
      <>Apasă <Key icon={<Download className={ICON} />}>Instalează</Key> din dreapta barei de adrese</>,
      <>Confirmă, iar Stafy se deschide în fereastra ei</>,
    ],
  },
}

const PERKS = [
  { icon: Zap, text: 'Pornește rapid' },
  { icon: AppWindow, text: 'Fără bara browserului' },
  { icon: RefreshCw, text: 'Același cont' },
]

/** The device's screen with Stafy's icon dropping in among the other apps (a phone or a desktop window). */
function InstallHero({ platform, installed }: { platform: InstallPlatform; installed: boolean }) {
  const phone = platform !== 'desktop'
  return (
    <div
      aria-hidden
      className="relative flex h-[132px] items-end justify-center overflow-hidden rounded-2xl bg-[radial-gradient(120%_90%_at_50%_0%,color-mix(in_srgb,var(--color-primary)_14%,var(--color-surface-2))_0%,var(--color-surface-2)_65%)]"
    >
      <div
        key={platform}
        className={`grid animate-[fade-in_300ms_ease-out_both] content-start bg-surface shadow-[0_0_0_6px_color-mix(in_srgb,var(--color-ink)_8%,transparent),var(--shadow-float)] ${
          phone ? 'mb-[-14px] h-[118px] w-[148px] grid-cols-4 gap-2.5 rounded-t-[22px] px-3.5 py-[18px]' : 'h-[108px] w-[236px] grid-cols-6 gap-[9px] rounded-t-[10px] px-3.5 pb-4 pt-3'
        }`}
      >
        {Array.from({ length: phone ? 7 : 5 }, (_, i) => (
          <span key={i} className={`aspect-square bg-surface-2 ${phone ? 'rounded-lg' : 'rounded-md'}`} />
        ))}
        <span className="relative aspect-square">
          <span className="motion-safe:animate-[install-glow_2.8s_ease-in-out_700ms_infinite] absolute -inset-1.5 rounded-xl bg-primary/30 blur-[8px]" />
          <img src={logoMark} alt="" className={`relative block size-full ${phone ? 'rounded-lg' : 'rounded-md'} ${installed ? '' : 'motion-safe:animate-[install-drop_620ms_cubic-bezier(.32,.72,0,1)_250ms_both]'}`} />
        </span>
      </div>
    </div>
  )
}

/** Install sheet: the browser's own dialog where it offers one, else the steps for the device (tabs for the others). */
export function InstallSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { installed, canPrompt } = useInstall()
  const own = detectPlatform()
  const browser = detectBrowser()
  // Counts presses of "Instalează" with no browser dialog; each one replays the step highlight.
  const [nudge, setNudge] = useState(0)
  const hint = nudge > 0
  const stepsRef = useRef<HTMLDivElement>(null)
  const steps = STEPS[own === 'desktop' && browser !== 'chromium' ? (`desktop-${browser}` as StepsKey) : own]

  const install = async () => {
    if (await runInstallPrompt()) return onClose()
    // No browser dialog (iPhone, Safari, Firefox): bring the steps into view instead.
    setNudge((n) => n + 1)
    stepsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  return (
    <Sheet
      open={open}
      onClose={() => {
        onClose()
        setNudge(0)
      }}
      title=""
      footer={
        installed ? (
          <button type="button" className={`${BTN_GHOST} w-full`} onClick={onClose}>
            Închide
          </button>
        ) : (
          <div className="flex gap-2">
            <button type="button" className={BTN_GHOST} onClick={onClose}>
              Nu acum
            </button>
            <button type="button" className={`${BTN_PRIMARY} flex-1`} onClick={() => void install()}>
              <Download className="size-3.5" />
              Instalează Stafy
            </button>
          </div>
        )
      }
    >
      <div className="flex flex-col gap-5">
        <InstallHero platform={own} installed={installed} />

        <div className="px-2 text-center">
          <div className="text-[19px] font-bold tracking-tight text-ink">{installed ? 'Stafy e instalată' : 'Ia Stafy pe ecranul principal'}</div>
          <div className="mt-1 text-[13.5px] leading-normal text-ink-muted">
            {installed ? 'O găsești printre aplicații.' : 'Se deschide ca o aplicație, într-o atingere.'}
          </div>
        </div>

        {!installed && (
          <div className="grid grid-cols-3 gap-2">
            {PERKS.map(({ icon: Icon, text }) => (
              <div key={text} className="flex flex-col items-center gap-1.5 rounded-xl bg-surface-2 px-1.5 py-2.5 text-center">
                <Icon aria-hidden className="size-[18px] text-primary" />
                <span className="text-xs font-semibold leading-snug text-ink-soft">{text}</span>
              </div>
            ))}
          </div>
        )}

        {!installed && !canPrompt && (
          <div ref={stepsRef} className="flex flex-col gap-3">
            {hint && (
              <p key={nudge} role="status" className="item-in m-0 flex items-center gap-2 rounded-xl bg-primary/10 px-3 py-2 text-[13px] font-semibold text-ink">
                <Info aria-hidden className="size-4 shrink-0 text-primary" />
                {own === 'ios'
                  ? 'Pe iPhone, instalarea se face din meniul Safari. Urmează pașii de mai jos.'
                  : 'Browserul tău nu permite instalarea dintr-un buton. Urmează pașii de mai jos.'}
              </p>
            )}
            {steps.steps.length > 0 && (
            <ol key={nudge} className="relative m-0 flex list-none flex-col gap-1 p-0">
              <span aria-hidden className="absolute bottom-4 left-[13px] top-4 w-[1.5px] rounded-sm bg-line" />
              {steps.steps.map((text, i) => {
                const last = i === steps.steps.length - 1
                return (
                  <li
                    key={i}
                    style={{ animationDelay: hint ? `${i * 260}ms` : `${120 + i * 80}ms` }}
                    className={`relative -mx-2 flex items-start gap-3 rounded-[10px] px-2 py-1.5 text-sm leading-relaxed text-ink-soft ${hint ? 'motion-safe:animate-[install-step_1100ms_both]' : 'item-in'}`}
                  >
                    <span
                      style={hint ? { animationDelay: `${i * 260}ms` } : undefined}
                      className={`flex size-[27px] shrink-0 items-center justify-center rounded-full text-[12.5px] font-bold ${hint ? 'motion-safe:animate-[install-num_600ms_var(--ease-out)_both]' : ''} ${
                        last
                          ? 'bg-primary text-white shadow-[0_0_0_4px_var(--color-surface)]'
                          : 'bg-surface text-ink-soft shadow-[inset_0_0_0_1.5px_var(--color-line),0_0_0_4px_var(--color-surface)]'
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="flex-1 pt-0.5">{text}</span>
                  </li>
                )
              })}
            </ol>
            )}
            <p className="m-0 flex items-start gap-2 rounded-xl bg-surface-2 px-3 py-2.5 text-xs leading-normal text-ink-muted">
              {own === 'desktop' ? <Monitor aria-hidden className="mt-px size-3.5 shrink-0" /> : <Smartphone aria-hidden className="mt-px size-3.5 shrink-0" />}
              {steps.note}
            </p>
          </div>
        )}
      </div>
    </Sheet>
  )
}