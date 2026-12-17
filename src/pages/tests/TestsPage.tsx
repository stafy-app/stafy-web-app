import * as Sentry from '@sentry/react'
import { useState } from 'react'
import { MonthPicker } from '@stafy/components/ui/MonthPicker'
import { Segmented } from '@stafy/components/ui/Segmented'
import { Sheet } from '@stafy/components/ui/Sheet'
import { Tabs } from '@stafy/components/ui/Tabs'
import { showToast } from '@stafy/lib/toast'

// Dev-only shadow page — see src/routes/index.tsx (registered only when
// import.meta.env.DEV). Not part of the product; not wired to useTopBar().
export default function TestsPage() {
  const [sheet, setSheet] = useState<'form' | 'tall' | 'long' | null>(null)
  const close = () => setSheet(null)
  const [tab, setTab] = useState<'people' | 'invites'>('people')
  const [month, setMonth] = useState({ year: 2026, month: 12 })
  const [metric, setMetric] = useState<'ron' | 'hours'>('ron')
  return (
    <div className="flex min-h-screen flex-col items-center gap-4 bg-page p-4">
      <div className="card w-full max-w-md bg-base-100 p-6 shadow-float">
        <h1 className="mb-4 text-[var(--text-h3)] font-semibold text-[var(--color-ink)]">
          Toast tests
        </h1>
        <div className="flex flex-col gap-3">
          <button
            type="button"
            className="btn btn-success"
            onClick={() => showToast('Salvat cu succes.')}
          >
            Success toast
          </button>
          <button
            type="button"
            className="btn btn-error"
            onClick={() => showToast('Nu am putut trimite formularul.', { tone: 'danger' })}
          >
            Danger toast
          </button>
          <button
            type="button"
            className="btn btn-info"
            onClick={() =>
              showToast('Se procesează, te rugăm așteaptă…', {
                tone: 'info',
                duration: 5000,
                icon: 'loading',
              })
            }
          >
            Info toast (custom duration + icon)
          </button>
          <button
            type="button"
            className="btn btn-outline btn-error"
            onClick={() => {
              const eventId = Sentry.captureException(new Error('Sentry test error (TestsPage)'))
              console.log('Sentry event id:', eventId)
            }}
          >
            Trigger Sentry test error
          </button>
        </div>
        <h2 className="mb-3 mt-6 text-lg font-semibold text-ink">Sheet (dialog)</h2>
        <div className="flex flex-col gap-3">
          <button type="button" className="btn" onClick={() => setSheet('form')}>Sheet cu formular + footer</button>
          <button type="button" className="btn" onClick={() => setSheet('tall')}>Sheet tall (telefon: 90%)</button>
          <button type="button" className="btn" onClick={() => setSheet('long')}>Sheet cu conținut lung</button>
        </div>
      </div>
      <div className="card w-full max-w-md bg-base-100 p-6 shadow-float">
        <h2 className="mb-3 text-lg font-semibold text-ink">Tabs / Segmented</h2>
        <Tabs
          value={tab}
          onChange={setTab}
          label="Echipă"
          tabs={[
            { value: 'people', label: 'Angajați', count: 4 },
            { value: 'invites', label: 'Invitații', count: 7 },
          ]}
        />
        <div className="mt-4 flex items-center gap-3">
          <Segmented
            value={metric}
            onChange={setMetric}
            label="Metrică"
            options={[
              { value: 'ron', label: 'Brut' },
              { value: 'hours', label: 'Ore' },
            ]}
          />
          <span className="text-sm text-ink-soft">{tab} · {metric}</span>
        </div>
        <div className="mt-3">
          <Segmented value={metric} onChange={setMetric} label="Metrică, lat" full options={[{ value: 'ron', label: 'Brut' }, { value: 'hours', label: 'Ore' }]} />
        </div>
      </div>
      <div className="card w-full max-w-md bg-base-100 p-6 shadow-float">
        <h2 className="mb-3 text-lg font-semibold text-ink">MonthPicker + toast cu acțiune</h2>
        <MonthPicker value={month} onChange={setMonth} max={{ year: 2026, month: 12 }} hours={{ '2026-11': 142.5, '2026-10': 160 }} />
        <div className="mt-4"><MonthPicker block showCurrent value={month} onChange={setMonth} max={{ year: 2026, month: 12 }} /></div>
        <button type="button" className="btn mt-4" onClick={() => showToast('Pontaj șters.', { action: { label: 'Anulează', onClick: () => showToast('Restaurat.') } })}>Toast cu Anulează</button>
      </div>
      <Sheet
        open={sheet === 'form'}
        onClose={close}
        title="Pontaj nou"
        footer={<button type="button" className="btn btn-primary w-full" onClick={close}>Salvează</button>}
      >
        <label className="mb-1 block text-sm text-ink-soft">Activitate</label>
        <input className="input mb-3 w-full" placeholder="Dev" />
        <label className="mb-1 block text-sm text-ink-soft">Notă</label>
        <textarea className="textarea w-full" rows={3} />
      </Sheet>
      <Sheet open={sheet === 'tall'} onClose={close} title="Sheet înalt" tall size="sm">
        <p className="text-ink-soft">Pe telefon umple 90% din înălțime; pe desktop e un dialog mic.</p>
      </Sheet>
      <Sheet open={sheet === 'long'} onClose={close} title="Conținut lung">
        {Array.from({ length: 40 }, (_, i) => (
          <p key={i} className="py-2 text-ink-soft">Rândul {i + 1}: derulează aici, pagina din spate rămâne pe loc.</p>
        ))}
      </Sheet>
    </div>
  )
}
