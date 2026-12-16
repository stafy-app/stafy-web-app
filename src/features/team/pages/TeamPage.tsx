import { useMemo, useState } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { Tabs } from '@stafy/components/ui/Tabs'
import { Empty } from '@stafy/components/ui/Empty'
import { ListSkeleton } from '@stafy/components/ui/Skeleton'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'
import { useTopBar } from '@stafy/hooks/useTopBar'
import { ICONS } from '@stafy/lib/icons'
import { getErrorMessage } from '@stafy/services/apiErrors'
import { getCurrentPeriod } from '@stafy/utils/period'
import type { InvitationOut } from '@stafy/api/generated/endpoints/index.schemas'
import { useTeamMembers } from '@stafy/features/team/hooks/useTeamMembers'
import { exportTeamCsv } from '@stafy/features/team/exportTeamCsv'
import { COMPANY_ROLES, getCompanyRoleLabel } from '@stafy/features/team/roles'
import { ListToolbar } from '@stafy/components/ui/ListToolbar'
import { MembersTable } from '@stafy/features/team/components/MembersTable'
import {
  useCancelInvitation,
  useInvitations,
  useResendInvitation,
} from '@stafy/features/invitations/hooks/useInvitations'
import { InvitationsTable } from '@stafy/features/invitations/components/InvitationsTable'
import { InvitationDetails } from '@stafy/features/invitations/components/InvitationDetails'
import { InviteDialog } from '@stafy/features/invitations/components/InviteDialog'
import { INVITATION_STATUS, INVITATION_STATUSES } from '@stafy/features/invitations/utils'
import { CARD } from '@stafy/components/ui/Card'

type Tab = 'people' | 'invites'

const SELECT = 'select select-sm border-transparent bg-surface-2 text-[13px] md:w-auto md:min-w-[150px]'
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** Echipă: employees and invitations are two tabs of one page (two routes, same component). */
function TeamPage({ tab }: { tab: Tab }) {
  const navigate = useNavigate()
  // `?invite=1` (command palette) opens the invite dialog.
  const { invite } = useSearch({ strict: false })
  const { year, month } = getCurrentPeriod()
  const membersQuery = useTeamMembers(year, month)
  const invitationsQuery = useInvitations()
  const resend = useResendInvitation()
  const cancel = useCancelInvitation()

  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [status, setStatus] = useState('')
  const [inviteOpen, setInviteOpen] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)

  const members = useMemo(() => membersQuery.data?.data ?? [], [membersQuery.data])
  const invitations = useMemo(() => invitationsQuery.data?.data ?? [], [invitationsQuery.data])
  const openInvitation = invitations.find((i) => i.id === openId) ?? null
  const monthLabel = new Date(year, month - 1, 1)
    .toLocaleDateString('ro-RO', { month: 'short' })
    .replace(/^./, (c) => c.toUpperCase())

  const query = search.trim().toLowerCase()
  const filteredMembers = members.filter(
    (m) =>
      (!query || `${m.user.first_name ?? ''} ${m.user.last_name ?? ''} ${m.user.email ?? ''}`.toLowerCase().includes(query)) &&
      (!role || m.user.role === role),
  )
  const filteredInvitations = invitations.filter(
    (i) => (!query || i.invited_email.toLowerCase().includes(query)) && (!status || i.status === status),
  )
  const statusCounts = invitations.reduce<Record<string, number>>((acc, i) => {
    acc[i.status] = (acc[i.status] ?? 0) + 1
    return acc
  }, {})

  const exportCsv = () => membersQuery.data && exportTeamCsv(membersQuery.data.data, year, month)
  const action = useMemo(
    () => (
      <div className="flex items-center gap-2">
        <button
          type="button"
          title="Descarcă lista (CSV)"
          aria-label="Descarcă lista angajaților (CSV)"
          disabled={!membersQuery.data}
          onClick={exportCsv}
          className="btn btn-ghost btn-square btn-sm"
        >
          <ICONS.download className="size-4" />
        </button>
        <button type="button" onClick={() => setInviteOpen(true)} className="btn btn-primary btn-sm hidden gap-1.5 md:inline-flex">
          <ICONS.plus className="size-3.5" />
          Invită angajat
        </button>
        <button
          type="button"
          title="Invită angajat"
          aria-label="Invită angajat"
          onClick={() => setInviteOpen(true)}
          className="btn btn-ghost btn-square btn-sm md:hidden"
        >
          <ICONS.plus className="size-[18px]" />
        </button>
      </div>
    ),
    // exportCsv closes over membersQuery.data, so `data` is its real dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [membersQuery.data, year, month],
  )
  useTopBar({ title: 'Echipă', action })

  const reset = () => {
    setSearch('')
    setRole('')
    setStatus('')
  }
  const anyFilter = Boolean(search || (tab === 'people' ? role : status))

  const resendInvitation = (invitation: InvitationOut) => resend.mutate(invitation)
  const cancelInvitation = (invitation: InvitationOut) => {
    cancel.mutate(invitation)
    setOpenId((current) => (current === invitation.id ? null : current))
  }

  const active = tab === 'people' ? membersQuery : invitationsQuery
  const activeCount = tab === 'people' ? filteredMembers.length : filteredInvitations.length

  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-4">
      <Tabs
        label="Echipă"
        value={tab}
        onChange={(next) => {
          setRole('')
          setStatus('')
          void navigate({ to: next === 'people' ? '/team' : '/invitations' })
        }}
        tabs={[
          { value: 'people', label: 'Angajați', count: membersQuery.data ? members.length : undefined },
          { value: 'invites', label: 'Invitații', count: invitationsQuery.data ? invitations.length : undefined },
        ]}
      />

      <section className={`${CARD} overflow-hidden`}>
        <ListToolbar
          search={search}
          onSearch={setSearch}
          placeholder={tab === 'people' ? 'Caută după nume sau email…' : 'Caută după email…'}
          count={tab === 'people' ? plural(activeCount, 'angajat', 'angajați') : plural(activeCount, 'invitație', 'invitații')}
          onReset={anyFilter ? reset : undefined}
          filter={
            tab === 'people' ? (
              <select aria-label="Rol" value={role} onChange={(e) => setRole(e.target.value)} className={SELECT}>
                <option value="">Toate rolurile</option>
                {COMPANY_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {getCompanyRoleLabel(r)}
                  </option>
                ))}
              </select>
            ) : (
              <select aria-label="Stare" value={status} onChange={(e) => setStatus(e.target.value)} className={SELECT}>
                <option value="">Toate stările</option>
                {INVITATION_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {INVITATION_STATUS[s].label} ({statusCounts[s] ?? 0})
                  </option>
                ))}
              </select>
            )
          }
        />

        {active.isLoading && <ListSkeleton label={tab === 'people' ? 'Se încarcă echipa…' : 'Se încarcă invitațiile…'} rows={6} />}
        {active.isError && (
          <QueryFeedback
            kind={active.data ? 'warning' : 'error'}
            message={
              active.data
                ? 'Nu am putut actualiza lista. Sunt afișate ultimele date încărcate.'
                : getErrorMessage(active.error, tab === 'people' ? 'Nu am putut încărca echipa.' : 'Nu am putut încărca invitațiile.')
            }
            onRetry={() => void active.refetch()}
            isRetrying={active.isFetching}
          />
        )}

        {tab === 'people' && membersQuery.data &&
          (filteredMembers.length > 0 ? (
            <MembersTable members={filteredMembers} monthLabel={monthLabel} />
          ) : (
            <Empty icon={ICONS.user} text={members.length ? 'Niciun angajat nu se potrivește filtrelor.' : 'Nu ai încă pe nimeni în echipă.'} />
          ))}
        {tab === 'invites' && invitationsQuery.data &&
          (filteredInvitations.length > 0 ? (
            <InvitationsTable
              invitations={filteredInvitations}
              onOpen={(i) => setOpenId(i.id)}
              onResend={resendInvitation}
              onCancel={cancelInvitation}
            />
          ) : (
            <Empty icon={ICONS.mail} text={invitations.length ? 'Nicio invitație nu se potrivește filtrelor.' : 'Nu ai trimis încă invitații.'} />
          ))}
      </section>

      <InviteDialog
        open={inviteOpen || invite === 1}
        onClose={() => {
          setInviteOpen(false)
          if (invite) void navigate({ to: '.', search: (prev) => ({ ...prev, invite: undefined }), replace: true })
        }}
        onSent={() => tab !== 'invites' && void navigate({ to: '/invitations' })}
      />
      <InvitationDetails
        invitation={openInvitation}
        onClose={() => setOpenId(null)}
        onResend={resendInvitation}
        onCancel={cancelInvitation}
      />
    </div>
  )
}

export const TeamPeoplePage = () => <TeamPage tab="people" />
export const TeamInvitationsPage = () => <TeamPage tab="invites" />
