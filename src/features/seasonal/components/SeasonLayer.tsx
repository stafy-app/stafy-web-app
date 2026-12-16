import { lazy, Suspense } from 'react'
import { useSeason } from '@stafy/features/seasonal/hooks/useSeason'
import type { SeasonArea } from '@stafy/features/seasonal/types'

const SeasonEffects = lazy(() => import('@stafy/features/seasonal/components/SeasonEffects'))

/** Mounted once per shell. Renders nothing, and fetches no effect code, unless a layer is on for this area. */
export function SeasonLayer({ area }: { area: SeasonArea }) {
  const { config, winter, holidays } = useSeason(area)
  if (!config || (!winter && !holidays)) return null

  return (
    <Suspense fallback={null}>
      <SeasonEffects config={config} winter={winter} holidays={holidays} />
    </Suspense>
  )
}
