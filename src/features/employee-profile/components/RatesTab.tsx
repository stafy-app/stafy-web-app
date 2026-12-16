import { useState } from 'react'
import type { EmployeeActivityRateOut } from '@stafy/api/generated/endpoints/index.schemas'
import { Empty } from '@stafy/components/ui/Empty'
import { RateFields } from '@stafy/components/ui/RateFields'
import { RateHistory } from '@stafy/components/ui/RateHistory'
import { isoDay } from '@stafy/utils/period'
import { Sheet } from '@stafy/components/ui/Sheet'
import { SoftTag } from '@stafy/components/ui/SoftTag'
import { ICONS } from '@stafy/lib/icons'
import { showToast } from '@stafy/lib/toast'
import { getCodedErrorMessage } from '@stafy/services/apiErrors'
import { useActivateOwnRateInEmployeeView, useSetEmployeeRate } from '@stafy/hooks/useEmployeeRates'
import { money2 } from '@stafy/utils/format'
import { CARD } from '@stafy/components/ui/Card'

interface RatesTabProps {
  employeeId: number
  rates: EmployeeActivityRateOut[]
  /** The viewed person is the caller: the backend only accepts a self rate through the self-service endpoint. */
  isSelf: boolean
}

const TH = 'h-9 px-3 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted'
const TD = 'h-12 px-3 text-[13px]'
const day = new Intl.DateTimeFormat('ro-RO', { day: 'numeric', month: 'short', year: 'numeric' })

function history(rate: EmployeeActivityRateOut): string {
  if (!rate.valid_since) return '—'
  const since = `din ${day.format(new Date(rate.valid_since))}`
  return rate.previous_rate ? `${since} · înainte ${money2.format(parseFloat(rate.previous_rate))} RON/h` : since
}

export function RatesTab({ employeeId, rates, isSelf }: RatesTabProps) {
  const [editing, setEditing] = useState<EmployeeActivityRateOut | null>(null)
  const [value, setValue] = useState('')
  const [from, setFrom] = useState(isoDay(new Date()))
  const setOther = useSetEmployeeRate(employeeId)
  const setOwn = useActivateOwnRateInEmployeeView(employeeId)
  const setRate = isSelf ? setOwn : setOther

  const open = (rate: EmployeeActivityRateOut) => {
    setEditing(rate)
    setValue(rate.hourly_rate_gross ?? '')
    setFrom(isoDay(new Date()))
  }
  const valid =
    Number.isFinite(parseFloat(value)) &&
    parseFloat(value) > 0 &&
    (!editing?.hourly_rate_gross || parseFloat(value) !== parseFloat(editing.hourly_rate_gross) || from !== isoDay(new Date()))
  const save = () => {
    if (!editing || !valid || setRate.isPending) return
    setRate.mutate(
      { activityId: editing.activity_id, hourlyRateGross: value, validFrom: from },
      {
        onSuccess: () => {
          showToast('Tarif salvat.')
          setEditing(null)
        },
        onError: (error) => showToast(getCodedErrorMessage(error, 'Nu am putut salva tariful.'), { tone: 'danger' }),
      },
    )
  }

  if (rates.length === 0) return <Empty text="Compania nu are încă nicio activitate" />

  return (
    <section className={`${CARD} overflow-hidden`}>
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-line-soft">
            <th className={TH}>Activitate</th>
            <th className={`${TH} text-right`}>Tarif brut (RON/h)</th>
            <th className={`${TH} hidden md:table-cell`}>Istoric</th>
            <th className={TH} />
          </tr>
        </thead>
        <tbody>
          {rates.map((rate) => (
            <tr key={rate.activity_id} className="border-b border-line-soft last:border-0">
              <td className={TD}>{rate.activity_name}</td>
              <td className={`${TD} text-right tabular-nums`}>
                {rate.hourly_rate_gross ? money2.format(parseFloat(rate.hourly_rate_gross)) : <SoftTag tone="warning">Fără tarif</SoftTag>}
              </td>
              <td className={`${TD} hidden text-ink-muted md:table-cell`}>{history(rate)}</td>
              <td className={`${TD} w-28 text-right`}>
                <button type="button" onClick={() => open(rate)} className="btn btn-ghost btn-xs gap-1.5">
                  <ICONS.pencil className="size-3.5" />
                  {rate.hourly_rate_gross ? 'Schimbă' : 'Setează'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Sheet
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing ? `Tarif · ${editing.activity_name}` : 'Tarif'}
        footer={
          <div className="flex items-center justify-end gap-2">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(null)}>
              Renunță
            </button>
            <button type="button" className="btn btn-primary btn-sm" disabled={!valid || setRate.isPending} onClick={save}>
              {setRate.isPending && <span className="loading loading-spinner loading-xs" />}
              Salvează
            </button>
          </div>
        }
      >
        <form
          className="flex flex-col gap-4 pt-1.5"
          onSubmit={(e) => {
            e.preventDefault()
            save()
          }}
        >
          <RateFields value={value} onValue={setValue} from={from} onFrom={setFrom} current={editing?.hourly_rate_gross ? parseFloat(editing.hourly_rate_gross) : undefined} />
          {editing?.hourly_rate_gross && editing.previous_rates?.length ? <RateHistory current={editing.hourly_rate_gross} previous={editing.previous_rates} /> : null}
        </form>
      </Sheet>
    </section>
  )
}
