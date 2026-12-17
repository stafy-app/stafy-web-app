import { useTheme } from '@stafy/hooks/useTheme'
import type { ThemePreference } from '@stafy/lib/theme'

const OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'light', label: 'Luminos' },
  { value: 'dark', label: 'Întunecat' },
  { value: 'system', label: 'Sistem' },
]

/** A miniature app window in one theme's colours (fixed palette: it must look the same in both themes). */
function Mini({ dark }: { dark: boolean }) {
  const c = dark
    ? { page: '#0A1120', bar: '#283650', card: '#1A2539', side: '#121B2D' }
    : { page: '#F5F6F8', bar: '#CBD5E1', card: '#FFFFFF', side: '#EEF1F5' }
  return (
    <span className="flex h-full w-full" style={{ background: c.page }}>
      <span className="w-[22%]" style={{ background: c.side }} />
      <span className="flex flex-1 flex-col gap-1.5 p-2">
        <span className="h-1.5 w-1/2 rounded-full" style={{ background: c.bar }} />
        <span className="flex-1 rounded-md" style={{ background: c.card }} />
        <span className="h-1.5 w-1/4 rounded-full bg-[#FF7A1A]" />
      </span>
    </span>
  )
}

/** Three preview tiles (light / dark / follow the system). */
export function ThemeTiles() {
  const { preference, setPreference } = useTheme()
  return (
    <div role="radiogroup" aria-label="Temă" className="grid max-w-[520px] grid-cols-3 gap-3 sm:gap-4">
      {OPTIONS.map(({ value, label }) => {
        const active = preference === value
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect()
              setPreference(value, { x: r.left + r.width / 2, y: r.top + r.height / 2 })
            }}
            className="flex flex-col gap-2 text-left"
          >
            <span className={`block aspect-[1.55] overflow-hidden rounded-xl ring-2 transition-shadow motion-reduce:transition-none ${active ? 'ring-primary' : 'ring-line hover:ring-ink-muted'}`}>
              {value === 'system' ? (
                <span className="flex h-full">
                  <span className="w-1/2 overflow-hidden">
                    <Mini dark={false} />
                  </span>
                  <span className="w-1/2 overflow-hidden">
                    <span className="block h-full w-[200%] -translate-x-1/2">
                      <Mini dark />
                    </span>
                  </span>
                </span>
              ) : (
                <Mini dark={value === 'dark'} />
              )}
            </span>
            <span className="flex items-center gap-1.5 text-[13px] font-medium text-ink">
              <span className={`size-3.5 rounded-full border-2 ${active ? 'border-primary bg-primary shadow-[inset_0_0_0_2px_var(--color-surface)]' : 'border-line'}`} />
              {label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
