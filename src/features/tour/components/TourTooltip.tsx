import { useNavigate } from '@tanstack/react-router'
import type { TooltipRenderProps } from 'react-joyride'
import { useActivities } from '@stafy/features/company-settings/hooks/useActivities'
import { ICONS } from '@stafy/lib/icons'
import { pauseTour } from '../tourStore'

// Joyride's default tooltip is inline hex; this one is built from the app's tokens so it follows the theme.
export function TourTooltip({ index, size, isLastStep, step, backProps, closeProps, primaryProps, skipProps, tooltipProps, controls }: TooltipRenderProps) {
  const navigate = useNavigate()
  const activities = useActivities()
  const gate = (step.data as { gate?: string } | undefined)?.gate
  // Only blocks once the list is known to be empty; a failed or loading query never traps the user.
  const blocked = gate === 'activities' && activities.isSuccess && (activities.data?.data ?? []).length === 0

  return (
    <div {...tooltipProps} className="shadow-float-lg w-[340px] max-w-[calc(100vw-32px)] rounded-2xl bg-surface p-4 text-ink ring-1 ring-line-soft">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-[15px] font-bold tracking-[-0.01em]">{step.title}</h2>
        <button {...closeProps} className="-mr-1 -mt-1 grid size-7 flex-none place-items-center rounded-lg text-ink-muted transition-colors hover:bg-ink/[0.07] hover:text-ink">
          <ICONS.close size={15} aria-hidden="true" />
        </button>
      </div>
      <p className="mt-1.5 text-[13.5px] leading-normal text-ink-soft">{step.content}</p>
      <div className="mt-4 flex items-center justify-between gap-2">
        <span className="text-xs tabular-nums text-ink-muted">
          {index + 1} / {size}
        </span>
        <div className="flex items-center gap-1.5">
          {index === 0 && (
            <button {...skipProps} className="btn btn-ghost btn-sm">
              Sari peste tur
            </button>
          )}
          {index > 0 && (
            <button {...backProps} className="btn btn-ghost btn-sm">
              Înapoi
            </button>
          )}
          {blocked ? (
            <>
              <button {...primaryProps} className="btn btn-ghost btn-sm">
                Mai târziu
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  controls.stop()
                  pauseTour(index + 1)
                  void navigate({ to: '/settings' })
                }}
              >
                Adaugă o activitate
              </button>
            </>
          ) : (
            <button {...primaryProps} className="btn btn-primary btn-sm">
              {isLastStep ? 'Gata' : 'Mai departe'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
