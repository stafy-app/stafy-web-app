import { useEffect, useState } from 'react'
import { useRouter } from '@tanstack/react-router'
import { EVENTS, useJoyride, type EventHandler, type Step } from 'react-joyride'
import { ICONS } from '@stafy/lib/icons'
import { useMarkTourSeen } from '../hooks/useMarkTourSeen'
import { buildSteps } from '../steps'
import { clearPause, endTour, type TourKind, useTourResume } from '../tourStore'
import { TourTooltip } from './TourTooltip'

// Lazy-loaded by TourGate (react-joyride is only paid for when a tour actually runs).
export default function TourHost({ kind }: { kind: TourKind }) {
  const router = useRouter()
  const markSeen = useMarkTourSeen()
  const resumeAt = useTourResume()
  const [steps, setSteps] = useState<Step[]>([])
  const [run, setRun] = useState(false)

  function finish() {
    markSeen(kind)
    endTour()
  }

  const onEvent: EventHandler = (data) => {
    if (data.type === EVENTS.TOUR_END) finish()
  }

  const { controls, Tour } = useJoyride({
    run,
    steps,
    continuous: true,
    tooltipComponent: TourTooltip,
    onEvent,
    locale: { back: 'Înapoi', close: 'Închide', last: 'Gata', next: 'Mai departe', skip: 'Sari peste tur' },
    options: {
      skipBeacon: true,
      zIndex: 80,
      overlayColor: 'var(--color-scrim-tour)',
      spotlightRadius: 12,
      spotlightPadding: 6,
      arrowColor: 'var(--color-surface)',
      closeButtonAction: 'skip',
      dismissKeyAction: false,
      overlayClickAction: false,
      blockTargetInteraction: true,
    },
  })

  useEffect(() => {
    // The tour starts on the shell's home page, so every highlighted element can exist.
    const home = kind === 'company' ? '/' : '/me'
    if (router.state.location.pathname !== home) void router.navigate({ to: home })
    const timer = window.setTimeout(() => {
      setSteps(buildSteps(kind))
      setRun(true)
    }, 600)
    return () => window.clearTimeout(timer)
  }, [kind, router])

  if (resumeAt === null) return Tour

  return (
    <>
      {Tour}
      <div className="fixed bottom-20 right-4 z-[90] flex items-center gap-1.5 md:bottom-6 md:right-6">
        <button
          type="button"
          className="btn btn-primary shadow-float-lg rounded-full"
          onClick={() => {
            clearPause()
            controls.start(resumeAt)
          }}
        >
          Continuă turul
        </button>
        <button type="button" aria-label="Închide turul" className="btn btn-circle btn-ghost bg-surface shadow-float" onClick={finish}>
          <ICONS.close size={16} aria-hidden="true" />
        </button>
      </div>
    </>
  )
}
