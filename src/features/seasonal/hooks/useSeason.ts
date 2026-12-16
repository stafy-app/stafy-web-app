import { useSyncExternalStore } from 'react'
import { activeLayers } from '@stafy/features/seasonal/calendar'
import { effectsEnabled, setEffectsEnabled, subscribeEffects } from '@stafy/features/seasonal/preference'
import { useSeasonConfig } from '@stafy/features/seasonal/hooks/useSeasonConfig'
import type { SeasonArea } from '@stafy/features/seasonal/types'

/** The user's own switch. */
export function useEffectsPref() {
  const on = useSyncExternalStore(subscribeEffects, effectsEnabled, () => true)
  return { on, set: setEffectsEnabled }
}

/**
 * What to draw in an area right now. `winter`/`holidays` already include the user's switch (honoured only
 * while the admin allows opting out); `active` ignores it, so a settings row can show up while effects exist.
 */
export function useSeason(area: SeasonArea) {
  const { data: config } = useSeasonConfig()
  const { on } = useEffectsPref()
  if (!config) return { config: undefined, winter: false, holidays: false, active: false, canOptOut: false }

  const layers = activeLayers(config, area)
  const shown = on || !config.allow_opt_out
  return {
    config,
    winter: layers.winter && shown,
    holidays: layers.holidays && shown,
    active: layers.winter || layers.holidays,
    canOptOut: config.allow_opt_out,
  }
}
