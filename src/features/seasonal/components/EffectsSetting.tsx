import { SettingsRow, SettingsRows } from '@stafy/features/settings/components/SettingsCard'
import { useEffectsPref, useSeason } from '@stafy/features/seasonal/hooks/useSeason'

/** "Efecte" row of Setări. Only shown while the admin has effects on and lets people turn them off. */
export function EffectsSetting() {
  const { active, canOptOut } = useSeason('admin') // the admin area passes the audience check: any shown effect counts
  const { on, set } = useEffectsPref()
  if (!active || !canOptOut) return null

  return (
    <SettingsRows>
      <SettingsRow
        title="Efecte"
        tip="Animațiile decorative din aplicație, de exemplu în perioada sărbătorilor. Le poți opri dacă te distrag sau ca să economisești bateria."
        sub="Animații decorative, pe acest dispozitiv"
        action={
          <input
            type="checkbox"
            role="switch"
            aria-label="Efecte"
            className="toggle toggle-primary"
            checked={on}
            onChange={(event) => set(event.target.checked)}
          />
        }
      />
    </SettingsRows>
  )
}
