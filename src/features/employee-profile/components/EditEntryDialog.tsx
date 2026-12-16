import { useState } from 'react'
import type { TimeEntryOut } from '@stafy/api/generated/endpoints/index.schemas'
import { Sheet } from '@stafy/components/ui/Sheet'
import { useUpdateTimeEntry } from '@stafy/hooks/useMyTime'
import { toLocalInput } from '@stafy/features/employee-profile/utils'

interface EditEntryDialogProps {
  entry: TimeEntryOut | null
  onClose: () => void
}

/** Manager correction of one entry's interval (PATCH). The rate stays the one the entry was made with. */
export function EditEntryDialog({ entry, onClose }: EditEntryDialogProps) {
  const [last, setLast] = useState(entry)
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const update = useUpdateTimeEntry()
  if (entry && entry !== last) {
    setLast(entry)
    setStart(toLocalInput(entry.time_start))
    setEnd(toLocalInput(entry.time_end))
  }
  if (entry && !last) return null

  const valid = start !== '' && end !== '' && new Date(end) > new Date(start)
  const save = () => {
    if (!entry || !valid || update.isPending) return
    update.mutate(
      { entryId: entry.id, data: { time_start: new Date(start).toISOString(), time_end: new Date(end).toISOString() } },
      { onSuccess: onClose },
    )
  }

  return (
    <Sheet
      open={entry !== null}
      onClose={onClose}
      title="Corectează pontajul"
      footer={
        <div className="flex items-center justify-end gap-2">
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            Renunță
          </button>
          <button type="button" className="btn btn-primary btn-sm" disabled={!valid || update.isPending} onClick={save}>
            {update.isPending && <span className="loading loading-spinner loading-xs" />}
            Salvează
          </button>
        </div>
      }
    >
      <div className="flex flex-col gap-4 pt-1.5">
        <div className="text-[13px] text-ink-muted">{last?.activity.activity_name}</div>
        <label className="block text-xs font-semibold text-ink-soft">
          <span className="mb-1.5 block">Început</span>
          <input type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} className="input w-full" />
        </label>
        <label className="block text-xs font-semibold text-ink-soft">
          <span className="mb-1.5 block">Sfârșit</span>
          <input type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} className="input w-full" />
        </label>
      </div>
    </Sheet>
  )
}
