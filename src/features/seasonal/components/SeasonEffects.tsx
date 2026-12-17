import { Garland } from '@stafy/features/seasonal/components/Garland'
import { Snowfall } from '@stafy/features/seasonal/components/Snowfall'
import { SnowCloud } from '@stafy/features/seasonal/components/SnowCloud'
import { prefersReducedMotion } from '@stafy/lib/motion'
import type { SeasonConfig } from '@stafy/features/seasonal/types'

/** The decorative layers themselves. A separate chunk: only fetched while a season window is on screen. */
export default function SeasonEffects({ config, winter, holidays }: { config: SeasonConfig; winter: boolean; holidays: boolean }) {
  return (
    <>
      {holidays && config.lights && <Garland palette={config.lights_style} />}
      {winter && config.snow && config.cloud && <SnowCloud />}
      {winter && config.snow && !prefersReducedMotion() && (
        <Snowfall intensity={config.intensity} interactive={config.interactive} fromCloud={config.cloud} />
      )}
    </>
  )
}
