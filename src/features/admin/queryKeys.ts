import type {
  GetAdminActivityParams,
  GetAdminGrowthParams,
  ListAdminCompaniesParams,
  ListAdminCompanyMembersParams,
} from '@stafy/api/generated/endpoints/index.schemas'

export const adminQueryKeys = {
  engagement: ['admin', 'engagement'] as const,
  usage: ['admin', 'usage'] as const,
  growth: (params?: GetAdminGrowthParams) => ['admin', 'growth', params] as const,
  invitationFunnel: ['admin', 'invitations-funnel'] as const,
  activity: (params?: GetAdminActivityParams) => ['admin', 'activity', params] as const,
  companies: {
    all: ['admin', 'companies'] as const,
    list: (params?: ListAdminCompaniesParams) => ['admin', 'companies', params] as const,
    summary: ['admin', 'companies-summary'] as const,
  },
  company: (companyId: number | null) => ['admin', 'company', companyId] as const,
  companyMembers: {
    all: ['admin', 'company-members'] as const,
    company: (companyId: number | null) => ['admin', 'company-members', companyId] as const,
    list: (companyId: number | null, params?: ListAdminCompanyMembersParams) =>
      ['admin', 'company-members', companyId, params] as const,
  },
  announcements: ['admin', 'announcements'] as const,
  companySubscription: (companyId: number | null) => ['admin', 'company-subscription', companyId] as const,
  companySubscriptionEvents: (companyId: number | null) =>
    ['admin', 'company-subscription-events', companyId] as const,
  infra: ['admin', 'infra'] as const,
}
