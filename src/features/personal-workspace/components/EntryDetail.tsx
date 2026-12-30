import { RateOverrideTag } from '@stafy/components/ui/RateOverrideTag'
import { Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { TimeEntryOut } from '@stafy/api/generated/endpoints/index.schemas'
import { Sheet } from '@stafy/components/ui/Sheet'
import { useDeleteTimeEntry } from '@stafy/features/time-tracking/hooks/useMyTime'
import { getActivityColor } from '@stafy/utils/activityColor'
import { fmtH, fmtRon, money2 } from '@stafy/utils/format'
import { hoursOf, payOf } from '@stafy/features/time-tracking/timeEntries'

interface EntryDetailProps {
  entry: TimeEntryOut | null
  onClose: () => void
  onEdit: (entry: TimeEntryOut) => void
}

const longDay = new Intl.DateTimeFormat('ro-RO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const time = new Intl.DateTimeFormat('ro-RO', { hour: '2-digit', minute: '2-digit' })
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="grid grid-cols-[120px_1fr] gap-4 border-t border-line-soft py-2.5 text-sm">
    <span className="text-ink-muted">{label}</span>
    <span className="font-medium tabular-nums [overflow-wrap:anywhere]">{children}</span>
  </div>
)

/** One entry's facts with Șterge (confirm, then an undo toast) and Editează. Keeps the last entry while it animates out. */
export function EntryDetail({ entry, onClose, onEdit }: EntryDetailProps) {
  const remove = useDeleteTimeEntry()
  const [last, setLast] = useState(entry)
  const [confirm, setConfirm] = useState(false)
  if (entry && entry !== last) {
    setLast(entry)
    setConfirm(false)
  }
  const e = last
  return (
    <Sheet
      open={entry !== null}
      onClose={onClose}
      title="Detalii pontaj"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            disabled={remove.isPending}
            onClick={() => {
              if (!e) return
              if (confirm) remove.mutate(e.id, { onSuccess: onClose })
              else setConfirm(true)
            }}
            className={`btn btn-ghost btn-sm gap-1.5 text-error ${confirm ? 'bg-error/10' : ''}`}
          >
            <Trash2 aria-hidden="true" className="size-3.5" />
            {confirm ? 'Confirmă ștergerea' : 'Șterge'}
          </button>
          <span className="flex gap-2">
            <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
              Închide
            </button>
            <button type="button" className="btn btn-primary btn-sm gap-1.5" onClick={() => e && onEdit(e)}>
              <Pencil aria-hidden="true" className="size-3.5" />
              Editează
            </button>
          </span>
        </div>
      }
    >
      {e && (
        <div className="flex flex-col">
          <Row label="Activitate">
            <span className="inline-flex items-center gap-2">
              <span className="size-2 rounded-full" style={{ background: getActivityColor(e.activity.id) }} />
              {e.activity.activity_name}
            </span>
          </Row>
          <Row label="Data">{cap(longDay.format(new Date(e.time_start)))}</Row>
          <Row label="Interval">
            {time.format(new Date(e.time_start))}–{time.format(new Date(e.time_end))} · {fmtH(hoursOf(e))}
          </Row>
          <Row label="Tarif brut">
            <span className="inline-flex flex-wrap items-center gap-2">
              {money2.format(parseFloat(e.rate_applied))} RON/h
              {e.rate_overridden && <RateOverrideTag />}
            </span>
          </Row>
          <Row label="Sumă brută">
            <strong>{fmtRon(payOf(hoursOf(e), parseFloat(e.rate_applied)))}</strong>
          </Row>
          {e.note && <Row label="Notă">{e.note}</Row>}
          {e.edited_by_name && <Row label="Corectat de">{e.edited_by_name}</Row>}
        </div>
      )}
    </Sheet>
  )
}
