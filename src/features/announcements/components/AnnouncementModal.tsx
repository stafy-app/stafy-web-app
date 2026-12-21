import { useEffect, useState } from 'react'
import { AnnouncementCard } from '@stafy/features/announcements/components/AnnouncementCard'
import { useActiveAnnouncements, useDismissAnnouncement } from '@stafy/features/announcements/hooks/useAnnouncements'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'
import { getErrorMessage } from '@stafy/services/apiErrors'

/**
 * Platform announcements as a modal over the whole app, one at a time, most severe first. Severity is
 * only an accent (icon tint and a dot), the card stays neutral. "Am înțeles" hides a non-critical one
 * for good (server-side); closing any announcement otherwise (X, backdrop, Escape) hides it only until
 * the page is reloaded, which is also all a `critical` one allows.
 */
export function AnnouncementModal() {
  const announcementsQuery = useActiveAnnouncements()
  const { data } = announcementsQuery
  const dismiss = useDismissAnnouncement()
  const [closedIds, setClosedIds] = useState<number[]>([])

  const queue = (data?.data ?? []).filter((announcement) => !closedIds.includes(announcement.id))
  const current = queue[0]
  const currentId = current?.id
  const queryFeedback = announcementsQuery.isError ? (
    <div className="fixed inset-x-0 top-0 z-30 px-4 pt-3 sm:px-6">
      <div className="mx-auto max-w-[1280px]">
        <QueryFeedback
          kind="warning"
          message={data
            ? 'Nu am putut actualiza anunțurile. Sunt afișate ultimele date încărcate.'
            : getErrorMessage(announcementsQuery.error, 'Nu am putut verifica anunțurile active.')}
          onRetry={() => void announcementsQuery.refetch()}
          isRetrying={announcementsQuery.isFetching}
        />
      </div>
    </div>
  ) : null

  function closeForNow() {
    if (currentId !== undefined) setClosedIds((ids) => [...ids, currentId])
  }

  useEffect(() => {
    if (currentId === undefined) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setClosedIds((ids) => [...ids, currentId as number])
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [currentId])

  if (!current) {
    return queryFeedback
  }

  return (
    <>
      {queryFeedback}
      <div className="modal modal-open modal-middle" role="dialog" aria-modal="true" aria-labelledby="announcement-title">
      <div className="modal-box w-11/12 max-w-xl bg-transparent p-0 shadow-none">
        <AnnouncementCard
          kind={current.kind}
          severity={current.severity}
          title={current.title}
          body={current.body}
          ctaLabel={current.cta_label}
          ctaUrl={current.cta_url}
          dismissible={current.dismissible}
          queueTotal={queue.length}
          dismissPending={dismiss.isPending}
          onClose={closeForNow}
          onDismiss={() => dismiss.mutate(current.id)}
        />
      </div>
      <div className="modal-backdrop" onClick={closeForNow} />
      </div>
    </>
  )
}
