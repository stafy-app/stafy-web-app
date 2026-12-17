import { keepPreviousData, type Query, type QueryKey } from '@tanstack/react-query'

/**
 * `placeholderData` that keeps the previous result on screen while a new month loads, but only when the first
 * `parts` key entries are unchanged (same employee), so another person's figures never stand in.
 * Typed as `keepPreviousData` so useQuery infers its data type exactly as it does for that helper.
 */
export function keepWhileSame(key: QueryKey, parts: number): typeof keepPreviousData {
  const same = (previousQuery: Query | undefined) =>
    previousQuery !== undefined && JSON.stringify(previousQuery.queryKey.slice(0, parts)) === JSON.stringify(key.slice(0, parts))
  return ((previous: unknown, previousQuery?: Query) => (same(previousQuery) ? previous : undefined)) as typeof keepPreviousData
}
