import { useState } from 'react'
import { GreetingCard } from '@stafy/features/seasonal/components/HolidayGreeting'
import { DayNightSwitch } from '@stafy/features/seasonal/components/DayNightSwitch'
import { Garland } from '@stafy/features/seasonal/components/Garland'
import { SeasonHat } from '@stafy/features/seasonal/components/SeasonHat'
import { Snowfall } from '@stafy/features/seasonal/components/Snowfall'
import { SnowCloud } from '@stafy/features/seasonal/components/SnowCloud'
import type { SeasonConfig } from '@stafy/features/seasonal/types'

/** A mock app screen that shows the draft config live (ignores dates, audience and the user's own switch). */
const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function SeasonPreview({ config }: { config: SeasonConfig }) {
  const [day, setDay] = useState(today)
  const date = new Date(`${day}T12:00:00`)
  return (
    <div className="flex flex-col gap-2">
    <label className="flex items-center gap-2 text-xs text-ink-soft">
      Previzualizează ziua
      <input type="date" value={day} onChange={(e) => e.target.value && setDay(e.target.value)} className="input input-xs rounded-md" />
    </label>
    <div className="relative h-[340px] overflow-hidden rounded-[14px] bg-page shadow-[inset_0_0_0_1px_var(--color-line)]">
      <div className="absolute inset-0 flex">
        <div className="flex w-[118px] flex-col gap-2.5 border-r border-line px-3 py-[26px]">
          <div className="mb-2 flex items-center gap-1.5">
            <span className="relative flex size-5 rounded-[5px] bg-primary">
              <SeasonHat area="admin" size={20} show={config.hat} />
            </span>
            <span className="text-[13px] font-bold">Stafy</span>
          </div>
          {[70, 52, 60, 44].map((w, i) => (
            <div key={i} className={`h-2 rounded ${i === 0 ? 'bg-ink/15' : 'bg-surface-2'}`} style={{ width: `${w}%` }} />
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-11 items-center justify-between border-b border-line-soft px-3.5">
            <span className="text-[13px] font-semibold">Bună ziua</span>
            <DayNightSwitch area="admin" frost={config.snow && config.frost_switch} />
          </div>
          <div className="flex flex-col gap-2.5 p-3.5">
            {config.greeting && <GreetingCard config={config} now={date} />}
            <div className="grid grid-cols-3 gap-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-12 rounded-[10px] bg-surface shadow-[inset_0_0_0_1px_var(--color-line-soft)]" />
              ))}
            </div>
            <div className="h-20 rounded-[10px] bg-surface shadow-[inset_0_0_0_1px_var(--color-line-soft)]" />
          </div>
        </div>
      </div>
      {config.lights && <Garland contained palette={config.lights_style} />}
      {config.snow && config.cloud && <SnowCloud contained />}
      {config.snow && <Snowfall contained intensity={config.intensity} interactive={config.interactive} fromCloud={config.cloud} />}
    </div>
    </div>
  )
}
