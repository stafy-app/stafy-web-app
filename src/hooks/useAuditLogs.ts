import { useQuery } from '@tanstack/react-query'
import { getAuditLogs } from '@stafy/api/generated/endpoints/audit-logs/audit-logs'
import type { ListAuditLogsParams } from '@stafy/api/generated/endpoints/index.schemas'
import { auditQueryKeys } from '@stafy/features/audit/queryKeys'

export function useAuditLogs(params: ListAuditLogsParams) {
  return useQuery({
    queryKey: auditQueryKeys.list(params),
    queryFn: () => getAuditLogs().listAuditLogs(params),
  })
}
