import type { ListAuditLogsParams } from '@stafy/api/generated/endpoints/index.schemas'

export const auditQueryKeys = {
  all: ['audit-logs'] as const,
  list: (params: ListAuditLogsParams) => ['audit-logs', params] as const,
}
