import { useRef, useState } from 'react'
import { ICONS } from '@stafy/lib/icons'
import { InfraKpiStrip } from '@stafy/features/admin/components/infra/InfraKpiStrip'
import { ProviderDetail } from '@stafy/features/admin/components/infra/ProviderDetail'
import { ProviderNav } from '@stafy/features/admin/components/infra/ProviderNav'
import { KPI_PROVIDER_KEYS, needsAttention } from '@stafy/features/admin/components/infra/providerHealth'
import { AdminPageHeader } from '@stafy/features/admin/components/ui/AdminPageHeader'
import { useAdminInfra, useRefreshAdminInfra } from '@stafy/features/admin/hooks/useAdminInfra'
import { getErrorMessage } from '@stafy/services/apiErrors'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'

export default function AdminInfraPage() {
  const infraQuery = useAdminInfra()
  const { data, isLoading, error, dataUpdatedAt, isFetching } = infraQuery
  const refresh = useRefreshAdminInfra()
  const busy = isFetching || refresh.isPending
  const providers = data?.providers ?? []

  // App-wide figures (code, emails, expiry dates) go in the strip above; the list is only real services.
  const isKpi = (key: string) => (KPI_PROVIDER_KEYS as readonly string[]).includes(key)
  const services = providers.filter((provider) => !isKpi(provider.key))
  const configured = services.filter((provider) => provider.health !== 'unconfigured')
  const unconfigured = services.filter((provider) => provider.health === 'unconfigured')
  // Services that need a look come first, then the healthy ones, then the unconfigured, each in the backend's order.
  const ordered = [
    ...configured.filter((provider) => needsAttention(provider)),
    ...configured.filter((provider) => !needsAttention(provider)),
    ...unconfigured,
  ]
  const attention = configured.filter((provider) => needsAttention(provider)).length

  // The first one is open until another is picked.
  const [picked, setPicked] = useState<string | null>(null)
  const selected = providers.find((provider) => provider.key === picked) ?? ordered[0]
  const detailRef = useRef<HTMLDivElement>(null)

  function select(key: string) {
    setPicked(key)
    // Stacked below `lg`, the detail sits under the list: bring it into view.
    if (window.innerWidth < 1024) detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <AdminPageHeader
        title="Infrastructură"
        subtitle="Starea serviciilor pe care rulează Stafy, doar pentru citire. Se actualizează singură în fiecare minut."
        action={
          <>
            {dataUpdatedAt > 0 && (
              <span className="text-[13px] text-[var(--color-ink-soft)] tabular-nums">
                Citit la {new Date(dataUpdatedAt).toLocaleTimeString('ro-RO')}
              </span>
            )}
            <button
              type="button"
              onClick={() => refresh.mutate()}
              disabled={busy}
              className="btn btn-sm btn-outline gap-2"
            >
              <ICONS.refresh className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} />
              Reîmprospătează
            </button>
          </>
        }
      />

      {error && (
        <QueryFeedback
          kind={data ? 'warning' : 'error'}
          message={data
            ? 'Nu am putut actualiza starea infrastructurii. Sunt afișate ultimele date încărcate.'
            : getErrorMessage(error, 'Nu am putut încărca starea infrastructurii.')}
          onRetry={() => void infraQuery.refetch()}
          isRetrying={isFetching}
        />
      )}

      {isLoading ? (
        <QueryFeedback kind="loading" message="Se încarcă starea infrastructurii…" />
      ) : data && providers.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-line)] bg-[var(--color-surface)] p-8 text-center text-[13px] text-[var(--color-ink-muted)]">
          Nu există servicii configurate pentru monitorizare.
        </div>
      ) : data ? (
        <div className="flex flex-col gap-6">
          <InfraKpiStrip providers={providers} selectedKey={selected?.key} onSelect={select} />
          <div className="grid items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
            <ProviderNav
              providers={ordered}
              selectedKey={selected?.key}
              onSelect={select}
              working={configured.length - attention}
              attention={attention}
            />
            <div ref={detailRef} className="min-w-0 scroll-mt-6">
              {selected && <ProviderDetail key={selected.key} provider={selected} />}
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
