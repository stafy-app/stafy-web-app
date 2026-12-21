import { useMemo, useState } from 'react'
import { Empty } from '@stafy/components/ui/Empty'
import { ListToolbar } from '@stafy/components/ui/ListToolbar'
import { ListSkeleton } from '@stafy/components/ui/Skeleton'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'
import { useAuditLogs } from '@stafy/features/audit/hooks/useAuditLogs'
import { useTopBar } from '@stafy/hooks/useTopBar'
import { ICONS } from '@stafy/lib/icons'
import { getErrorMessage } from '@stafy/services/apiErrors'
import { ACTION_LABELS, formatAuditDetail } from '@stafy/features/audit/auditLogFormat'
import { Highlight } from '@stafy/features/audit/components/Highlight'
import { fold } from '@stafy/features/audit/fold'
import { CARD } from '@stafy/components/ui/Card'
import { TD, TH } from '@stafy/components/ui/rows'

const PAGE = 50
// While searching, the text filter runs over the loaded rows, so load as many as the API allows.
const SEARCH_PAGE = 200
const FIELD = 'h-8 rounded-[10px] border-transparent bg-surface-2 text-[13px] font-medium'
const when = new Intl.DateTimeFormat('ro-RO', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })

/** Company audit log: who did what to whom, with search, action and date filters. */
export default function AuditPage() {
  useTopBar({ title: 'Audit', backTo: '/settings' })
  const [search, setSearch] = useState('')
  const [action, setAction] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [limit, setLimit] = useState(PAGE)
  const searching = search.trim() !== ''

  const query = useAuditLogs({
    limit: searching ? SEARCH_PAGE : limit,
    offset: 0,
    action: action || undefined,
    date_from: from ? new Date(`${from}T00:00:00`).toISOString() : undefined,
    date_to: to ? new Date(`${to}T23:59:59`).toISOString() : undefined,
  })
  const data = query.data

  const rows = useMemo(() => {
    const all = (data?.data ?? []).map((e) => ({
      entry: e,
      label: ACTION_LABELS[e.action] ?? e.action,
      detail: formatAuditDetail(e),
    }))
    const q = fold(search.trim())
    if (!q) return all
    return all.filter((r) => [r.entry.actor_name, r.entry.target_name ?? '', r.label, r.detail].some((f) => fold(f).includes(q)))
  }, [data, search])

  const anyFilter = searching || action !== '' || from !== '' || to !== ''
  const reset = () => {
    setSearch('')
    setAction('')
    setFrom('')
    setTo('')
    setLimit(PAGE)
  }
  const count = `${rows.length} ${rows.length === 1 ? 'acțiune' : 'acțiuni'}`

  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-3">
      <section className={`${CARD} overflow-hidden`}>
        <ListToolbar
          search={search}
          onSearch={setSearch}
          placeholder="Caută după persoană sau detalii…"
          count={count}
          onReset={anyFilter ? reset : undefined}
          filter={
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Acțiune"
                value={action}
                onChange={(e) => {
                  setAction(e.target.value)
                  setLimit(PAGE)
                }}
                className={`select select-sm w-full md:w-auto md:min-w-[190px] ${FIELD}`}
              >
                <option value="">Toate acțiunile</option>
                {Object.entries(ACTION_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <input type="date" aria-label="De la" value={from} onChange={(e) => setFrom(e.target.value)} className={`input input-sm w-[150px] ${FIELD}`} />
              <span className="text-[13px] text-ink-muted">–</span>
              <input type="date" aria-label="Până la" value={to} onChange={(e) => setTo(e.target.value)} className={`input input-sm w-[150px] ${FIELD}`} />
            </div>
          }
        />

        {query.isLoading && <ListSkeleton label="Se încarcă istoricul…" rows={8} />}
        {query.isError && (
          <QueryFeedback
            kind={data ? 'warning' : 'error'}
            message={data ? 'Nu am putut actualiza istoricul. Sunt afișate ultimele date încărcate.' : getErrorMessage(query.error, 'Nu am putut încărca istoricul.')}
            onRetry={() => void query.refetch()}
            isRetrying={query.isFetching}
          />
        )}

        {data &&
          (rows.length === 0 ? (
            <Empty icon={ICONS.clock} text={searching ? `Nicio acțiune pentru „${search.trim()}"` : 'Nicio acțiune pentru filtrele alese'} sub={anyFilter ? 'Încearcă alte filtre.' : undefined} />
          ) : (
            <>
              <ul className="m-0 list-none p-0 md:hidden">
                {rows.map(({ entry, label, detail }, i) => (
                  <li key={entry.id} className={`px-4 py-3 ${i ? 'border-t border-line-soft' : ''}`}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-[15px] font-semibold text-ink">
                        <Highlight text={label} query={search} />
                      </span>
                      <span className="text-xs whitespace-nowrap tabular-nums text-ink-muted">{when.format(new Date(entry.created_at))}</span>
                    </div>
                    <div className="mt-1 text-[13px] text-ink-soft">
                      <Highlight text={entry.actor_name} query={search} />
                      {entry.target_name && entry.target_name !== entry.actor_name && (
                        <>
                          {' → '}
                          <Highlight text={entry.target_name} query={search} />
                        </>
                      )}
                    </div>
                    {detail && (
                      <div className="mt-0.5 text-[13px] break-words text-ink-muted">
                        <Highlight text={detail} query={search} />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
              <table className="hidden w-full border-collapse md:table">
                <thead>
                  <tr>
                    <th className={`${TH} border-b border-line-soft pl-5`}>Dată</th>
                    <th className={`${TH} border-b border-line-soft`}>Acțiune</th>
                    <th className={`${TH} border-b border-line-soft`}>Cine</th>
                    <th className={`${TH} border-b border-line-soft`}>Pentru cine</th>
                    <th className={`${`${TH} border-b border-line-soft`} w-full`}>Detalii</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ entry, label, detail }) => (
                    <tr key={entry.id}>
                      <td className={`${TD} border-b border-line-soft whitespace-nowrap pl-5 tabular-nums text-ink-muted`}>{when.format(new Date(entry.created_at))}</td>
                      <td className={`${TD} border-b border-line-soft font-semibold whitespace-nowrap text-ink`}>
                        <Highlight text={label} query={search} />
                      </td>
                      <td className={`${TD} border-b border-line-soft text-ink-soft`}>
                        <Highlight text={entry.actor_name} query={search} />
                      </td>
                      <td className={`${TD} border-b border-line-soft text-ink-soft`}>{entry.target_name ? <Highlight text={entry.target_name} query={search} /> : '—'}</td>
                      <td className={`${TD} border-b border-line-soft max-w-0 truncate tabular-nums text-ink-muted`} title={detail}>{detail ? <Highlight text={detail} query={search} /> : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          ))}
      </section>

      {data?.has_more && !searching && (
        <button type="button" className="btn btn-sm mx-auto" onClick={() => setLimit((l) => l + PAGE)}>
          Încarcă mai multe
        </button>
      )}
      {data?.has_more && searching && <p className="m-0 text-center text-xs text-ink-muted">Căutarea se face în ultimele {SEARCH_PAGE} acțiuni; restrânge intervalul de date pentru mai vechi.</p>}
    </div>
  )
}
