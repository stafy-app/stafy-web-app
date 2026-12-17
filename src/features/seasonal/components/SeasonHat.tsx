import { useSeason } from '@stafy/features/seasonal/hooks/useSeason'
import type { SeasonArea } from '@stafy/features/seasonal/types'

/** Santa hat resting on a logo. The parent must be `relative` and not clip overflow; `size` is the logo's size in px. */
export function SeasonHat({ area, size, show }: { area: SeasonArea; size: number; /** Force it on or off (the admin preview). */ show?: boolean }) {
  const { config, holidays } = useSeason(area)
  if (!(show ?? (config && holidays && config.hat))) return null

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size * 0.82}
      viewBox="0 0 28 23"
      className="pointer-events-none absolute -rotate-[16deg]"
      style={{ top: -size * 0.42, left: -size * 0.22 }}
    >
      <path d="M4.5 17 C5.5 9 10 3.2 16.5 3.4 C21 3.6 23.6 7.2 24 11.6 L21.2 10.6 C19.6 8.4 17 9.2 16.2 12 C15.6 14 16 16 16.4 17.2 Z" fill="#E0323F" />
      <path d="M16.5 3.4 C21 3.6 23.6 7.2 24 11.6 L21.2 10.6 C20.6 7.4 18.8 5.2 16.5 3.4 Z" fill="#B3202C" opacity=".55" />
      <rect x="2.4" y="15.4" width="17.4" height="5.4" rx="2.7" fill="#F5F7FB" />
      <circle cx="23.6" cy="12.2" r="3" fill="#F5F7FB" />
      <path d="M4 17.6 h14" stroke="#D9DFEA" strokeWidth=".8" strokeLinecap="round" opacity=".8" fill="none" />
    </svg>
  )
}
