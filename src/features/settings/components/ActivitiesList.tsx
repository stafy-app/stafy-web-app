import { useState } from 'react'
import { Empty } from '@stafy/components/ui/Empty'
import { ListSkeleton } from '@stafy/components/ui/Skeleton'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'
import { useActivities, useCreateActivity, useDeleteActivity, useUpdateActivity } from '@stafy/features/company-settings/hooks/useActivities'
import { BTN_PRIMARY } from '@stafy/components/ui/buttons'
import { ICONS } from '@stafy/lib/icons'
import { showToast } from '@stafy/lib/toast'
import { getErrorMessage, getApiError, getCodedErrorMessage } from '@stafy/services/apiErrors'
import { getActivityColor } from '@stafy/utils/activityColor'
import { CARD } from '@stafy/components/ui/Card'

const usageText = (n: number) => (n === 0 ? 'Nefolosită' : `${n} ${n === 1 ? 'angajat' : 'angajați'}`)

/** Company activities: rename in place, add at the bottom, delete only when nobody uses them. */
export function ActivitiesList() {
  const query = useActivities()
  const create = useCreateActivity()
  const update = useUpdateActivity()
  const remove = useDeleteActivity()
  const [editingId, setEditingId] = useState<number | null>(null)
  const [value, setValue] = useState('')
  const [draft, setDraft] = useState('')
  const activities = query.data?.data ?? []

  const conflict = (error: unknown, fallback: string) =>
    getApiError(error)?.code === 'activity_already_exists' ? 'Există deja o activitate cu acest nume.' : getCodedErrorMessage(error, fallback)

  async function commitRename(id: number, current: string) {
    const name = value.trim()
    setEditingId(null)
    if (!name || name === current) return
    try {
      await update.mutateAsync({ activityId: id, data: { activity_name: name } })
      showToast('Activitate redenumită.')
    } catch (error) {
      showToast(conflict(error, 'Nu am putut salva activitatea.'), { tone: 'danger' })
    }
  }

  async function add() {
    const name = draft.trim()
    if (name.length < 2 || create.isPending) return
    try {
      await create.mutateAsync({ activity_name: name })
      setDraft('')
      showToast('Activitate adăugată.')
    } catch (error) {
      showToast(conflict(error, 'Nu am putut adăuga activitatea.'), { tone: 'danger' })
    }
  }

  async function del(id: number) {
    try {
      await remove.mutateAsync(id)
      showToast('Activitate ștearsă.')
    } catch (error) {
      showToast(getCodedErrorMessage(error, 'Nu am putut șterge activitatea.'), { tone: 'danger' })
    }
  }

  if (query.isLoading) return <ListSkeleton label="Se încarcă activitățile…" rows={3} />
  if (query.isError && !query.data)
    return <QueryFeedback kind="error" message={getErrorMessage(query.error, 'Nu am putut încărca activitățile.')} onRetry={() => void query.refetch()} isRetrying={query.isFetching} />

  return (
    <section className={`${CARD} overflow-hidden`}>
      {activities.length === 0 && <Empty text="Nicio activitate încă" sub="Adaugă prima activitate mai jos." />}
      {activities.map((a, i) => (
        <div key={a.id} className={`group flex h-14 items-center gap-3 px-5 sm:px-7 ${i ? 'border-t border-line-soft' : ''}`}>
          <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ background: getActivityColor(a.id) }} />
          {editingId === a.id ? (
            <input
              autoFocus
              aria-label={`Redenumește ${a.activity_name}`}
              className="input h-8 w-64 max-w-[55%] border-transparent bg-surface-2 text-sm"
              maxLength={30}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onBlur={() => void commitRename(a.id, a.activity_name)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void commitRename(a.id, a.activity_name)
                if (e.key === 'Escape') setEditingId(null)
              }}
            />
          ) : (
            <span className="truncate text-sm font-semibold text-ink">{a.activity_name}</span>
          )}
          <span className="flex-1" />
          <span className="text-[13px] tabular-nums text-ink-muted">{usageText(a.usage_count)}</span>
          <span className="flex gap-0.5 sm:hover-reveal sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
            <button
              type="button"
              title="Redenumește"
              aria-label={`Redenumește ${a.activity_name}`}
              className="btn btn-ghost btn-square btn-xs text-ink-muted"
              onClick={() => {
                setEditingId(a.id)
                setValue(a.activity_name)
              }}
            >
              <ICONS.pencil className="size-3.5" />
            </button>
            <button
              type="button"
              title={a.usage_count ? 'Folosită, nu se poate șterge' : 'Șterge'}
              aria-label={`Șterge ${a.activity_name}`}
              disabled={a.usage_count > 0 || remove.isPending}
              className="btn btn-ghost btn-square btn-xs text-ink-muted hover:text-error"
              onClick={() => void del(a.id)}
            >
              <ICONS.trash className="size-3.5" />
            </button>
          </span>
        </div>
      ))}
      <form
        className="flex items-center gap-2 border-t border-line-soft bg-surface-2/40 px-4 py-3.5 sm:px-6"
        onSubmit={(e) => {
          e.preventDefault()
          void add()
        }}
      >
        <input
          aria-label="Activitate nouă"
          placeholder="Activitate nouă, ex. Suport"
          maxLength={30}
          className="input h-9 flex-1 border-transparent bg-surface-2 text-[13px]"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button type="submit" className={BTN_PRIMARY} disabled={draft.trim().length < 2 || create.isPending}>
          <ICONS.plus className="size-3.5" />
          Adaugă
        </button>
      </form>
    </section>
  )
}
