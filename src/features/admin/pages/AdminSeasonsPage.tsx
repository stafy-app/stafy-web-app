import { AdminPageHeader } from '@stafy/features/admin/components/ui/AdminPageHeader'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'
import { AdminSeasonsForm } from '@stafy/features/admin/components/AdminSeasonsForm'
import { useSeasonConfig } from '@stafy/features/seasonal/hooks/useSeasonConfig'

export default function AdminSeasonsPage() {
  const { data, isLoading, isError, refetch, isRefetching } = useSeasonConfig()

  return (
    <>
      <AdminPageHeader
        title="Sezoane"
        subtitle="Iarna și sărbătorile din aplicație: când pornesc, ce efecte arată și ce mesaje au. Se aplică tuturor, imediat după salvare."
      />
      {isLoading && <QueryFeedback kind="loading" message="Se încarcă sezonul…" />}
      {isError && !data && (
        <QueryFeedback kind="error" message="Nu am putut încărca sezonul." onRetry={() => refetch()} isRetrying={isRefetching} />
      )}
      {data && <AdminSeasonsForm initial={data} />}
    </>
  )
}
