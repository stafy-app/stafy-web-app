import type { getSeason } from '@stafy/api/generated/endpoints/season/season'

// Derived from the endpoint so the names of Orval's generated models never matter here.
type RawSeason = Awaited<ReturnType<ReturnType<typeof getSeason>['getSeason']>>

export type SeasonWindow = Required<NonNullable<RawSeason['winter']>>

/** What the admin changed for one dated message; `null`/missing keeps the built-in text. */
export interface MomentOverride {
  title?: string | null
  text?: string | null
  start?: string | null
  end?: string | null
  off: boolean
}

/**
 * The generated model marks every field optional (they all have server defaults), but the server always sends
 * every field, so the app works with the complete shape.
 */
export type SeasonConfig = Omit<Required<RawSeason>, 'winter' | 'holidays' | 'audience' | 'moments'> & {
  winter: SeasonWindow
  holidays: SeasonWindow
  audience: Required<NonNullable<RawSeason['audience']>>
  moments: Record<string, MomentOverride>
}

export const completeSeason = (raw: RawSeason) => raw as SeasonConfig

/** Where the layer is mounted: the app shells, the signed-out screens, or the admin console. */
export type SeasonArea = 'company' | 'personal' | 'login' | 'admin'
