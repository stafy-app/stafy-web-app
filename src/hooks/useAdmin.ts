import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { getAdmin } from '@stafy/api/generated/endpoints/admin/admin'
import type {
  AdminCompanyNotesIn,
  AdminCompanyRestrictionIn,
  AdminUserActionIn,
  AnnouncementIn,
  AnnouncementPatchInStatus,
  AdminSubscriptionChangeIn,
  GetAdminActivityParams,
  GetAdminGrowthParams,
  ListAdminCompaniesParams,
  ListAdminCompanyMembersParams,
} from '@stafy/api/generated/endpoints/index.schemas'
import { showToast } from '@stafy/lib/toast'
import { getCodedErrorMessage } from '@stafy/services/apiErrors'
import { adminQueryKeys } from '@stafy/features/admin/queryKeys'
import { announcementQueryKeys } from '@stafy/features/announcements/queryKeys'

export function useAdminEngagement() {
  return useQuery({
    queryKey: adminQueryKeys.engagement,
    queryFn: () => getAdmin().getAdminEngagement(),
  })
}

export function useAdminUsage() {
  return useQuery({
    queryKey: adminQueryKeys.usage,
    queryFn: () => getAdmin().getAdminUsage(),
  })
}

export function useAdminGrowth(params?: GetAdminGrowthParams) {
  return useQuery({
    queryKey: adminQueryKeys.growth(params),
    queryFn: () => getAdmin().getAdminGrowth(params),
  })
}

export function useAdminInvitationFunnel() {
  return useQuery({
    queryKey: adminQueryKeys.invitationFunnel,
    queryFn: () => getAdmin().getAdminInvitationsFunnel(),
  })
}

export function useAdminActivity(params?: GetAdminActivityParams) {
  return useQuery({
    queryKey: adminQueryKeys.activity(params),
    queryFn: () => getAdmin().getAdminActivity(params),
  })
}

const ADMIN_COMPANIES_KEY = adminQueryKeys.companies.all
const ADMIN_COMPANIES_SUMMARY_KEY = adminQueryKeys.companies.summary

export function useAdminCompanies(params?: ListAdminCompaniesParams) {
  return useQuery({
    queryKey: adminQueryKeys.companies.list(params),
    queryFn: () => getAdmin().listAdminCompanies(params),
    placeholderData: keepPreviousData,
  })
}

export function useAdminCompaniesSummary() {
  return useQuery({
    queryKey: adminQueryKeys.companies.summary,
    queryFn: () => getAdmin().getAdminCompaniesSummary(),
  })
}

export function useAdminCompany(companyId: number | null) {
  return useQuery({
    queryKey: adminQueryKeys.company(companyId),
    queryFn: () => getAdmin().getAdminCompany(companyId as number),
    enabled: companyId !== null,
  })
}

export function useAdminCompanyMembers(companyId: number | null, params?: ListAdminCompanyMembersParams) {
  return useQuery({
    queryKey: adminQueryKeys.companyMembers.list(companyId, params),
    queryFn: () => getAdmin().listAdminCompanyMembers(companyId as number, params),
    enabled: companyId !== null,
    placeholderData: keepPreviousData,
  })
}

export function useAdminSetCompanyNotes(companyId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: AdminCompanyNotesIn) => getAdmin().setAdminCompanyNotes(companyId, data),
    onSuccess: (detail) => {
      queryClient.setQueryData(adminQueryKeys.company(companyId), detail)
      showToast('Nota și etichetele au fost salvate.')
    },
    onError: (error) => {
      showToast(getCodedErrorMessage(error, 'Nu am putut salva nota.'), { tone: 'danger' })
    },
  })
}

export function useAdminSetCompanyRestriction(companyId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: AdminCompanyRestrictionIn) => getAdmin().setAdminCompanyRestriction(companyId, data),
    onSuccess: (detail) => {
      queryClient.setQueryData(adminQueryKeys.company(companyId), detail)
      queryClient.invalidateQueries({ queryKey: ADMIN_COMPANIES_KEY })
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.companySubscription(companyId) })
      showToast(detail.restriction ? 'Restricția a fost aplicată.' : 'Restricția a fost ridicată.')
    },
    onError: (error) => {
      showToast(getCodedErrorMessage(error, 'Nu am putut schimba restricția.'), { tone: 'danger' })
    },
  })
}

export function useAdminSetUserBlocked(companyId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ userId, blocked, data }: { userId: number; blocked: boolean; data: AdminUserActionIn }) =>
      blocked ? getAdmin().blockAdminUser(userId, data) : getAdmin().unblockAdminUser(userId, data),
    onSuccess: (_result, { blocked }) => {
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.companyMembers.company(companyId) })
      showToast(blocked ? 'Contul a fost blocat.' : 'Contul a fost deblocat.')
    },
    onError: (error) => {
      showToast(getCodedErrorMessage(error, 'Nu am putut schimba starea contului.'), { tone: 'danger' })
    },
  })
}

function invalidateAdminAnnouncementQueries(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: adminQueryKeys.announcements })
  void queryClient.invalidateQueries({ queryKey: announcementQueryKeys.active })
  void queryClient.invalidateQueries({ queryKey: announcementQueryKeys.public })
}

export function useAdminAnnouncements() {
  return useQuery({
    queryKey: adminQueryKeys.announcements,
    queryFn: () => getAdmin().listAdminAnnouncements(),
  })
}

export function useAdminSaveAnnouncement() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number | null; data: AnnouncementIn }) =>
      id === null ? getAdmin().createAdminAnnouncement(data) : getAdmin().updateAdminAnnouncement(id, data),
    onSuccess: () => {
      invalidateAdminAnnouncementQueries(queryClient)
      showToast('Anunțul a fost salvat.')
    },
    onError: (error) => {
      showToast(getCodedErrorMessage(error, 'Nu am putut salva anunțul.'), { tone: 'danger' })
    },
  })
}

export function useAdminSetAnnouncementStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: AnnouncementPatchInStatus }) =>
      getAdmin().updateAdminAnnouncement(id, { status }),
    onSuccess: () => {
      invalidateAdminAnnouncementQueries(queryClient)
    },
    onError: (error) => {
      showToast(getCodedErrorMessage(error, 'Nu am putut schimba starea anunțului.'), { tone: 'danger' })
    },
  })
}

export function useAdminDeleteAnnouncement() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => getAdmin().deleteAdminAnnouncement(id),
    onSuccess: () => {
      invalidateAdminAnnouncementQueries(queryClient)
      showToast('Anunțul a fost șters.')
    },
    onError: (error) => {
      showToast(getCodedErrorMessage(error, 'Nu am putut șterge anunțul.'), { tone: 'danger' })
    },
  })
}

export function useAdminCompanySubscription(companyId: number | null) {
  return useQuery({
    queryKey: adminQueryKeys.companySubscription(companyId),
    queryFn: () => getAdmin().getAdminCompanySubscription(companyId as number),
    enabled: companyId !== null,
  })
}

export function useAdminSubscriptionEvents(companyId: number | null) {
  return useQuery({
    queryKey: adminQueryKeys.companySubscriptionEvents(companyId),
    queryFn: () => getAdmin().listAdminCompanySubscriptionEvents(companyId as number),
    enabled: companyId !== null,
  })
}

export function useAdminSetSubscription(companyId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: AdminSubscriptionChangeIn) =>
      getAdmin().changeAdminCompanySubscription(companyId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.companySubscription(companyId) })
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.companySubscriptionEvents(companyId) })
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.company(companyId) })
      queryClient.invalidateQueries({ queryKey: ADMIN_COMPANIES_KEY })
      queryClient.invalidateQueries({ queryKey: ADMIN_COMPANIES_SUMMARY_KEY })
      showToast('Planul companiei a fost actualizat.')
    },
    onError: (error) => {
      showToast(getCodedErrorMessage(error, 'Nu am putut actualiza planul.'), { tone: 'danger' })
    },
  })
}
