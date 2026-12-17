import '@stafy/features/seasonal/seasonal.css'
import { useId, type MouseEvent } from 'react'
import { useTheme } from '@stafy/hooks/useTheme'
import { useSeason } from '@stafy/features/seasonal/hooks/useSeason'
import type { SeasonArea } from '@stafy/features/seasonal/types'

const STARS = [[8, 6, 2], [16, 15, 1.5], [24, 7, 1.2], [12, 21, 1.2], [30, 18, 1.6], [21, 3, 1]]
const FLAKES = [[6, 0, 2.6], [14, 1.1, 3.1], [22, 0.5, 2.4], [31, 1.7, 2.9], [39, 0.2, 2.7], [47, 1.3, 3.3], [27, 2.2, 2.5]]

/** Sun that rolls right and is "bitten" into a moon; flakes and a snow cap on top while the winter layer is on. Flips light/dark. */
export function DayNightSwitch({ area, frost: frostProp }: { area: SeasonArea; /** Force the winter decor on or off (the admin preview). */ frost?: boolean }) {
  const { resolved, setPreference } = useTheme()
  const { config, winter } = useSeason(area)
  const id = useId()
  const frost = frostProp ?? (winter && !!config?.frost_switch)
  const dark = resolved === 'dark'
  const W = 46
  const H = 24
  const K = 18
  const pad = (H - K) / 2
  const travel = W - K - pad * 2
  const u = H / 28

  function toggle(e: MouseEvent<HTMLButtonElement>) {
    const r = e.currentTarget.getBoundingClientRect()
    setPreference(dark ? 'light' : 'dark', { x: r.left + pad + K / 2 + (dark ? travel : 0), y: r.top + H / 2 })
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Temă întunecată"
      title={dark ? 'Treci pe zi' : 'Treci pe noapte'}
      onClick={toggle}
      className="dn-switch"
      style={{ width: W, height: H }}
    >
      <span className="dn-track" aria-hidden="true">
        <span className="dn-sky dn-day" />
        <span className="dn-sky dn-night" />
        <span className="dn-clouds">
          <svg width={W} height={H} viewBox="0 0 56 28" className="absolute inset-0">
            <g fill="#fff" opacity=".55"><circle cx="40" cy="20" r="6" /><circle cx="48" cy="17" r="7" /><circle cx="55" cy="21" r="6" /></g>
            <g fill="#fff"><circle cx="35" cy="25" r="5" /><circle cx="42" cy="23" r="6" /><circle cx="50" cy="25" r="6" /><circle cx="57" cy="24" r="5" /></g>
          </svg>
        </span>
        <span className="dn-stars">
          {STARS.map(([x, y, r], i) => (
            <span key={i} className="dn-star" style={{ left: x * u, top: y * u, width: r * u, height: r * u, animationDelay: `${i * 0.37}s` }} />
          ))}
          <span className="dn-shoot" style={{ left: 30 * u, top: 4 * u }} />
        </span>
        {frost &&
          FLAKES.map(([x, d, t], i) => (
            <span key={i} className="dn-flake" style={{ left: x * u, width: (i % 3 ? 2 : 2.6) * u, height: (i % 3 ? 2 : 2.6) * u, animationDuration: `${t}s`, animationDelay: `-${d}s` }} />
          ))}
      </span>
      {frost && (
        <svg className="dn-cap" aria-hidden="true" width={W} height={8 * u} viewBox="0 0 56 8" preserveAspectRatio="none">
          <path d="M9 5.2 C10 2.6 13 2.2 15 3.4 C17 1.6 21 1.8 22.6 3.6 C25 2.4 28 2.8 29 4.4 C31 3.4 33.6 3.8 34.4 5.2 C33 6.4 30 6 28.4 6.2 C26 7 23 6.2 21 6.6 C18 7.2 15 6.2 13 6.6 C11 6.8 9.4 6.4 9 5.2 Z" fill="#F7FAFF" />
          <circle cx="40" cy="5.2" r="1.3" fill="#F7FAFF" />
          <circle cx="43" cy="5.6" r=".9" fill="#F7FAFF" />
        </svg>
      )}
      <span className="dn-knob" aria-hidden="true" style={{ top: pad, left: pad, width: K, height: K, transform: `translateX(${dark ? travel : 0}px)` }}>
        <svg width={K} height={K} viewBox="0 0 24 24" style={{ filter: dark ? 'drop-shadow(0 0 5px rgba(214,226,255,.55))' : 'drop-shadow(0 0 5px rgba(255,196,48,.95))' }}>
          <defs>
            <mask id={`${id}m`}>
              <rect x="-4" y="-4" width="32" height="32" fill="#fff" />
              <circle className="dn-bite" cx="17" cy="7" r="9" fill="#000" style={{ transform: dark ? 'none' : 'translate(16px, -16px)' }} />
            </mask>
          </defs>
          <g mask={`url(#${id}m)`}>
            <circle className="dn-body" cx="12" cy="12" r="11" fill={dark ? '#E8EEF9' : '#FFC83A'} />
            {[[8, 14, 2.2], [12.5, 18.5, 1.4], [5.5, 9, 1]].map(([x, y, r], i) => (
              <circle key={i} className="dn-crater" cx={x} cy={y} r={r} fill="#C9D3E6" style={{ opacity: dark ? 1 : 0 }} />
            ))}
          </g>
        </svg>
      </span>
    </button>
  )
}