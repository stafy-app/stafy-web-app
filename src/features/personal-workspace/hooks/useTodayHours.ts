import { useEmployeeTimeEntries } from '@stafy/features/time-tracking/hooks/useEmployeeTimeEntries'
import { useProfile } from '@stafy/hooks/useProfile'
import { getCurrentPeriod } from '@stafy/utils/period'
import { hoursOf } from '@stafy/features/time-tracking/timeEntries'

/** Hours clocked today (from the month's entries query shared with Acasă); `ready` once that query has data. */
export function useTodayHours(enabled = true): { hours: number; ready: boolean } {
  const { data: profile } = useProfile()
  const { year, month } = getCurrentPeriod()
  const { data } = useEmployeeTimeEntries(profile?.id ?? 0, year, month, undefined, enabled && profile?.id != null)
  const day = new Date().getDate()
  const hours = (data?.data ?? []).filter((e) => new Date(e.time_start).getDate() === day).reduce((t, e) => t + hoursOf(e), 0)
  return { hours, ready: !!data }
}
