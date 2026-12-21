import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getTimeEntries } from '@stafy/api/generated/endpoints/time-entries/time-entries'
import { getTimer } from '@stafy/api/generated/endpoints/timer/timer'
import type { TimeEntryOut } from '@stafy/api/generated/endpoints/index.schemas'
import { invalidateTimeEntryQueries } from '@stafy/features/time-tracking/hooks/useMyTime'
import { showToast } from '@stafy/lib/toast'
import { getApiError, getCodedErrorMessage } from '@stafy/services/apiErrors'
import { fmtH } from '@stafy/utils/format'
import { hoursOf } from '@stafy/features/time-tracking/timeEntries'
import { openEntryEditor } from '@stafy/features/personal-workspace/editEntry'
import { personalWorkspaceQueryKeys } from '@stafy/features/personal-workspace/queryKeys'
import { buzz } from '@stafy/features/personal-workspace/utils/timer'

/** The server holds the timer (one per user and company), so it survives reloads and shows on every device. */
export function useMyTimer(enabled = true) {
  return useQuery({
    queryKey: personalWorkspaceQueryKeys.timer,
    queryFn: () => getTimer().getMyTimer(),
    enabled,
    refetchOnWindowFocus: true,
  })
}

function useTimerMutation<V, R = unknown>(
  fn: (vars: V) => Promise<R>,
  fallback: string,
  opts: { entries?: boolean; done?: (result: R, undo: () => void) => void } = {},
) {
  const queryClient = useQueryClient()
  const refresh = () => void queryClient.invalidateQueries({ queryKey: personalWorkspaceQueryKeys.timer })
  return useMutation({
    mutationFn: fn,
    onSuccess: (result) => {
      refresh()
      if (opts.entries) invalidateTimeEntryQueries(queryClient)
      opts.done?.(result, refresh)
    },
    onError: (error) => {
      const code = getApiError(error)?.code
      showToast(
        code === 'time_entry_overlap'
          ? 'Intervalul se suprapune cu alt pontaj. Cronometrul rămâne oprit: ștergi pontajul din calea lui sau renunți la cronometru.'
          : code === 'timer_too_long'
            ? 'Cronometrul a depășit durata maximă a unui pontaj. Renunță la el și adaugă pontajul manual.'
            : getCodedErrorMessage(error, fallback),
        { tone: 'danger' },
      )
      refresh()
    },
  })
}

export const useStartTimer = () =>
  useTimerMutation<number>((activityId) => getTimer().startMyTimer({ activity_id: activityId }), 'Nu am putut porni cronometrul.', { done: buzz })

export const useSwitchTimer = () =>
  useTimerMutation<number>((activityId) => getTimer().switchMyTimer({ activity_id: activityId }), 'Nu am putut schimba activitatea.')

export const useDiscardTimer = () =>
  useTimerMutation<void>(() => getTimer().discardMyTimer(), 'Nu am putut renunța la cronometru.', { done: () => showToast('Cronometru șters.') })

/** Stop saves a normal entry; the toast can take it back ("Anulează": the entry goes and the timer resumes from its start) or correct it. */
export function useStopTimer() {
  const queryClient = useQueryClient()
  return useTimerMutation<void, TimeEntryOut>(() => getTimer().stopMyTimer({}), 'Nu am putut salva pontajul.', {
    entries: true,
    done: (entry) => {
      buzz()
      const undo = async () => {
        try {
          await getTimeEntries().deleteTimeEntry(entry.id)
          await getTimer().startMyTimer({ activity_id: entry.activity.id, started_at: entry.time_start })
        } catch (error) {
          showToast(getCodedErrorMessage(error, 'Nu am putut anula salvarea.'), { tone: 'danger' })
        }
        void queryClient.invalidateQueries({ queryKey: personalWorkspaceQueryKeys.timer })
        invalidateTimeEntryQueries(queryClient)
      }
      showToast(`Pontaj salvat · ${fmtH(hoursOf(entry))}`, {
        duration: 6000,
        actions: [
          { label: 'Anulează', onClick: () => void undo() },
          { label: 'Editează', onClick: () => openEntryEditor(entry) },
        ],
      })
    },
  })
}
