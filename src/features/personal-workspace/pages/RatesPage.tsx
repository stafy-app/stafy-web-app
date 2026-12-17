import { Plus } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import type { EmployeeActivityRateOut } from '@stafy/api/generated/endpoints/index.schemas'
import { ListSkeleton } from '@stafy/components/ui/Skeleton'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'
import { CARD, CARD_TITLE } from '@stafy/components/ui/Card'
import { Empty } from '@stafy/components/ui/Empty'
import { Field, INPUT } from '@stafy/components/ui/Field'
import { RateFields } from '@stafy/components/ui/RateFields'
import { RateHistory } from '@stafy/components/ui/RateHistory'
import { Sheet } from '@stafy/components/ui/Sheet'
import { useEmployeeRates } from '@stafy/hooks/useEmployeeRates'
import { useCreateMyActivity, useDeleteMyActivity, useUpdateMyHourlyRate } from '@stafy/hooks/useMyTime'
import { useProfile } from '@stafy/hooks/useProfile'
import { getActivityColor } from '@stafy/utils/activityColor'
import { useTopBar } from '@stafy/hooks/useTopBar'
import { getErrorMessage } from '@stafy/services/apiErrors'
import { fmtH, fmtRon, money2 } from '@stafy/utils/format'
import { getCurrentPeriod, isoDay } from '@stafy/utils/period'

const dateFmt = new Intl.DateTimeFormat('ro-RO', { day: 'numeric', month: 'short', year: 'numeric' })
const rate = (v: string | number) => `${money2.format(Number(v))} RON/h`

/** Tarife: the rate per activity in the current company, with its history; editable only in one's own company. */
export default function RatesPage() {
  const { data: profile } = useProfile()
  return profile?.id != null ? <Rates id={profile.id} own={profile.is_own_company ?? false} /> : null
}

function Rates({ id, own }: { id: number; own: boolean }) {
  const { year, month } = getCurrentPeriod()
  const query = useEmployeeRates(id, year, month)
  const [open, setOpen] = useState<EmployeeActivityRateOut | null>(null)
  const [adding, setAdding] = useState(false)

  const action = useMemo(
    () =>
      own ? (
        <button type="button" className="btn btn-sm gap-1.5 border-0 bg-surface-2 text-ink hover:bg-line-soft max-md:hidden" onClick={() => setAdding(true)}>
          <Plus aria-hidden="true" className="size-4" />
          Adaugă tarif
        </button>
      ) : undefined,
    [own],
  )
  useTopBar({ title: 'Tarife', subtitle: 'Cât câștigi brut pe oră, pe fiecare activitate', action })

  if (query.isError && !query.data) {
    return <QueryFeedback kind="error" message={getErrorMessage(query.error, 'Nu am putut încărca tarifele.')} onRetry={() => void query.refetch()} isRetrying={query.isFetching} />
  }
  if (!query.data) return <ListSkeleton label="Se încarcă tarifele…" rows={4} />
  const rows = query.data.data.filter((r) => r.hourly_rate_gross)

  return (
    <div className="mx-auto flex max-w-[960px] flex-col gap-4">
      <section className={`${CARD} overflow-hidden`}>
        <h2 className={`m-0 px-4 py-3.5 md:px-5 ${CARD_TITLE}`}>Tarifele tale</h2>
        {rows.length === 0 ? (
          <Empty text={own ? 'Adaugă prima activitate și tariful ei pe oră' : 'Managerul îți setează tarifele; le vezi aici când sunt gata'} />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-t border-line-soft text-left text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                <th className="px-4 py-2 font-semibold md:px-5">Activitate</th>
                <th className="px-3 py-2 text-right font-semibold">Tarif actual</th>
                <th className="hidden px-3 py-2 font-semibold md:table-cell">Valabil din</th>
                <th className="hidden px-3 py-2 font-semibold md:table-cell">Tarife anterioare</th>
                <th className="hidden px-4 py-2 text-right font-semibold md:table-cell md:px-5">Luna aceasta</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.activity_id} className="item-in row-hover cursor-pointer border-t border-line-soft" tabIndex={0} onClick={() => setOpen(r)} onKeyDown={(e) => e.key === 'Enter' && setOpen(r)}>
                  <td className="px-4 py-3 font-semibold md:px-5"><span className="inline-flex items-center gap-2"><span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ background: getActivityColor(r.activity_id) }} />{r.activity_name}</span></td>
                  <td className="px-3 py-3 text-right font-semibold tabular-nums">{rate(r.hourly_rate_gross!)}</td>
                  <td className="hidden px-3 py-3 text-ink-soft md:table-cell">{r.valid_since ? dateFmt.format(new Date(r.valid_since)) : '—'}</td>
                  <td className="hidden px-3 py-3 tabular-nums text-ink-muted md:table-cell">{(r.previous_rates ?? []).length ? (r.previous_rates ?? []).map((p) => `${money2.format(Number(p))} RON/h`).join(', ') : '—'}</td>
                  <td className="hidden px-4 py-3 text-right tabular-nums text-ink-soft md:table-cell md:px-5">
                    {fmtH(r.hours_this_month)} · {fmtRon(Number(r.estimated_amount))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      {own && (
        <button type="button" className="btn btn-block h-12 gap-2 rounded-2xl border-0 bg-surface-2 md:hidden" onClick={() => setAdding(true)}>
          <Plus aria-hidden="true" className="size-4" />
          Adaugă tarif
        </button>
      )}
      <p className="m-0 text-xs text-ink-muted">
        {own ? 'Un tarif nou se aplică de la data aleasă: pontajele din acea zi încoace se recalculează, cele dinainte rămân la tariful lor.' : 'Tarifele le stabilește managerul.'}
      </p>
      <RateSheet rate={open} own={own} onClose={() => setOpen(null)} />
      <AddSheet open={adding} onClose={() => setAdding(false)} />
    </div>
  )
}

function RateSheet({ rate: r, own, onClose }: { rate: EmployeeActivityRateOut | null; own: boolean; onClose: () => void }) {
  const update = useUpdateMyHourlyRate()
  const remove = useDeleteMyActivity()
  const today = isoDay(new Date())
  const [last, setLast] = useState(r)
  const [value, setValue] = useState('')
  const [from, setFrom] = useState(today)
  const [confirm, setConfirm] = useState(false)
  if (r && r !== last) {
    setLast(r)
    setValue(String(Number(r.hourly_rate_gross)))
    setFrom(today)
    setConfirm(false)
  }
  const cur = last
  const v = Number(value)
  const changed = cur && v > 0 && (v !== Number(cur.hourly_rate_gross) || from !== today)

  return (
    <Sheet
      open={r !== null}
      onClose={onClose}
      title={cur?.activity_name ?? ''}
      footer={
        own && cur ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button type="button" disabled={remove.isPending} className={`btn btn-ghost btn-sm h-auto min-h-8 py-1 text-error ${confirm ? 'bg-error/10' : ''}`} onClick={() => (confirm ? remove.mutate(cur.activity_id, { onSuccess: onClose }) : setConfirm(true))}>
              {confirm ? 'Confirmă ștergerea activității' : 'Șterge activitatea'}
            </button>
            <button type="button" disabled={!changed || update.isPending} className="btn btn-primary btn-sm" onClick={() => update.mutate({ activityId: cur.activity_id, hourlyRateGross: String(v), validFrom: from }, { onSuccess: onClose })}>
              Salvează tariful
            </button>
          </div>
        ) : (
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            Închide
          </button>
        )
      }
    >
      {cur && (
        <div className="flex flex-col gap-4">
          {own && <RateFields value={value} onValue={setValue} from={from} onFrom={setFrom} current={Number(cur.hourly_rate_gross)} />}
          <RateHistory current={cur.hourly_rate_gross!} previous={cur.previous_rates} />
        </div>
      )}
    </Sheet>
  )
}

function AddSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const create = useCreateMyActivity()
  const [name, setName] = useState('')
  const [value, setValue] = useState('')
  const valid = name.trim().length >= 2 && Number(value) > 0
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!valid) return
    create.mutate({ activity_name: name.trim(), hourly_rate_gross: value }, { onSuccess: () => { setName(''); setValue(''); onClose() } })
  }
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Tarif nou"
      footer={
        <div className="flex justify-end gap-2">
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            Anulează
          </button>
          <button type="submit" form="add-rate" disabled={!valid || create.isPending} className="btn btn-primary btn-sm">
            Adaugă
          </button>
        </div>
      }
    >
      <form id="add-rate" onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
        <Field id="add-name" label="Activitate">
          <input id="add-name" className={INPUT} maxLength={30} value={name} onChange={(e) => setName(e.target.value)} placeholder="Numele activității" />
        </Field>
        <Field id="add-val" label="Tarif pe oră (brut)">
          <input id="add-val" className={INPUT} type="number" inputMode="decimal" min="0" step="0.01" value={value} onChange={(e) => setValue(e.target.value)} />
        </Field>
      </form>
    </Sheet>
  )
}
