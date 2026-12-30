import '@stafy/features/reports/reports.css'
import { useEffect, useMemo, useRef, useState } from 'react'
import { PDFViewer, pdf } from '@react-pdf/renderer'
import { Empty } from '@stafy/components/ui/Empty'
import { InfoTip } from '@stafy/components/ui/InfoTip'
import { MonthPicker } from '@stafy/components/ui/MonthPicker'
import { Skeleton, SkeletonView } from '@stafy/components/ui/Skeleton'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'
import { useEmployeeTimeEntries } from '@stafy/features/time-tracking/hooks/useEmployeeTimeEntries'
import { useMediaQuery } from '@stafy/hooks/useMediaQuery'
import { useClearReportBonus, useEmployeeReport, useSetReportBonus } from '@stafy/features/reports/hooks/useReports'
import { useTopBar } from '@stafy/hooks/useTopBar'
import { ICONS } from '@stafy/lib/icons'
import { showToast } from '@stafy/lib/toast'
import { getErrorMessage } from '@stafy/services/apiErrors'
import { getCurrentPeriod, type Period } from '@stafy/utils/period'
import { useTeamMembers } from '@stafy/features/team/hooks/useTeamMembers'
import { BonusSection } from '@stafy/features/reports/components/BonusSection'
import { EmployeePicker } from '@stafy/features/reports/components/EmployeePicker'
import { ReportDocument } from '@stafy/features/reports/components/ReportDocument'
import { CARD } from '@stafy/components/ui/Card'
import { getFullName } from '@stafy/utils/initials'
import { fmtH } from '@stafy/utils/format'

const SECTION = 'border-t border-line-soft px-4 py-3.5 first:border-t-0'
const TITLE = 'mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-ink-muted'

/** Monthly report per employee: controls on the left, the real PDF as a live A4 preview on the right. */
export default function ReportsPage() {
  const [period, setPeriod] = useState<Period>(getCurrentPeriod)
  const [pickedId, setPickedId] = useState<number | null>(null)
  const [includeEntries, setIncludeEntries] = useState(true)
  const [downloading, setDownloading] = useState(false)
  // The live <PDFViewer> is an iframe into the browser's PDF viewer; phones (iOS above all) don't render
  // PDFs inline, so below lg the preview is a summary and the download shares/saves the file.
  const wide = useMediaQuery('(min-width: 1024px)')
  const phone = useMediaQuery('(max-width: 767px)')

  const teamQuery = useTeamMembers(period.year, period.month)
  const members = useMemo(() => teamQuery.data?.data ?? [], [teamQuery.data])
  const selectedId = pickedId ?? members[0]?.user.id ?? null
  const hasEmployee = selectedId !== null

  const reportQuery = useEmployeeReport(selectedId ?? 0, period.year, period.month, hasEmployee)
  const report = reportQuery.data
  const entriesQuery = useEmployeeTimeEntries(selectedId ?? 0, period.year, period.month, undefined, hasEmployee && includeEntries)
  const entries = useMemo(() => entriesQuery.data?.data ?? [], [entriesQuery.data])
  const setBonus = useSetReportBonus(selectedId ?? 0, period.year, period.month)
  const clearBonus = useClearReportBonus(selectedId ?? 0, period.year, period.month)
  const canDownload = !!report && (!includeEntries || !!entriesQuery.data) && !downloading

  async function download() {
    if (!report || !canDownload) return
    setDownloading(true)
    try {
      const blob = await pdf(<ReportDocument report={report} includeTimeEntries={includeEntries} timeEntries={entries} />).toBlob()
      const fileName = `RA-${report.employee.last_name ?? 'angajat'}-${period.year}-${String(period.month).padStart(2, '0')}.pdf`
      // Phones: the native share sheet is the reliable way to get a file out; fall back to a plain download.
      if (!wide && typeof navigator.canShare === 'function') {
        const file = new File([blob], fileName, { type: 'application/pdf' })
        if (navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({ files: [file], title: fileName })
            showToast('PDF salvat.')
            return
          } catch (error) {
            if (error instanceof DOMException && error.name === 'AbortError') return
          }
        }
      }
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = fileName
      link.click()
      // Deferred: revoking right after click() can cancel the download in some browsers.
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      showToast('PDF descărcat.')
    } catch {
      showToast('Nu am putut genera PDF-ul.', { tone: 'danger' })
    } finally {
      setDownloading(false)
    }
  }

  // The top-bar action must be a stable element; the click goes through a ref to the latest handler.
  const downloadRef = useRef(download)
  useEffect(() => {
    downloadRef.current = download
  })
  const max = getCurrentPeriod()
  const action = useMemo(
    () => (
      <div className="flex items-center gap-2">
        {!phone && <MonthPicker value={period} onChange={setPeriod} max={max} align="right" />}
        <button
          type="button"
          disabled={!canDownload}
          onClick={() => void downloadRef.current()}
          aria-label="Descarcă PDF"
          title="Descarcă PDF"
          className="btn btn-primary btn-sm gap-1.5 max-md:btn-square"
        >
          {downloading ? <span className="loading loading-spinner loading-xs" /> : <ICONS.download className="size-4" />}
          <span className="max-md:hidden">Descarcă PDF</span>
        </button>
      </div>
    ),
    // `max` is a fresh object each render but never changes within a month.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [phone, period, canDownload, downloading],
  )
  useTopBar({ title: 'Rapoarte', action })

  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-4">
      {phone && <MonthPicker block showCurrent value={period} onChange={setPeriod} max={max} />}

      <div className="grid items-start gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
        <section className={`${CARD} z-[2] lg:sticky lg:top-0`}>
          <div className={SECTION}>
            <div className={TITLE}>Angajat</div>
            {teamQuery.isLoading && (
              <SkeletonView label="Se încarcă echipa…">
                <Skeleton className="h-10 w-full" />
              </SkeletonView>
            )}
            {teamQuery.isError && !teamQuery.data && (
              <QueryFeedback kind="error" message={getErrorMessage(teamQuery.error, 'Nu am putut încărca echipa.')} onRetry={() => void teamQuery.refetch()} isRetrying={teamQuery.isFetching} />
            )}
            {teamQuery.data &&
              (members.length > 0 ? (
                <EmployeePicker members={members} selectedId={selectedId} onSelect={setPickedId} />
              ) : (
                <p className="m-0 text-[13px] text-ink-muted">Nu există angajați pentru care să generezi un raport.</p>
              ))}
          </div>

          <div className={SECTION}>
            <div className={TITLE}>Opțiuni</div>
            <label className="flex min-h-8 cursor-pointer items-center gap-1.5 text-[13px] font-medium text-ink">
              <span>Lista de pontaje</span>
              <InfoTip size={14} text="Adaugă în raport toate pontajele din lună, zi cu zi." />
              <input type="checkbox" className="toggle toggle-primary toggle-sm ml-auto" checked={includeEntries} disabled={!hasEmployee} onChange={(e) => setIncludeEntries(e.target.checked)} />
            </label>
            {includeEntries && entriesQuery.isError && !entriesQuery.data && (
              <QueryFeedback kind="error" message={getErrorMessage(entriesQuery.error, 'Nu am putut încărca lista pontajelor.')} onRetry={() => void entriesQuery.refetch()} isRetrying={entriesQuery.isFetching} />
            )}
          </div>

          <div className={SECTION}>
            <div className={TITLE}>
              Bonus
              <InfoTip size={13} text="Apare ca linie separată în raportul angajatului. Se păstrează pe luna aleasă." />
            </div>
            {hasEmployee ? (
              <BonusSection
                key={`${selectedId}-${period.year}-${period.month}-${report?.bonus?.amount ?? ''}`}
                bonus={report?.bonus}
                saving={setBonus.isPending}
                onSave={(amount, reason) => setBonus.mutate({ amount, reason })}
                onClear={() => clearBonus.mutate()}
              />
            ) : (
              <p className="m-0 text-[13px] text-ink-muted">Alege un angajat.</p>
            )}
          </div>
        </section>

        <div className="min-w-0">
          <div className="mb-2.5 flex items-center gap-1.5 px-0.5 text-xs text-ink-muted">
            Previzualizare · A4
            <InfoTip size={13} text={wide ? 'Așa arată PDF-ul, cu sume brute. „Descarcă PDF" din antet îl salvează.' : 'Previzualizarea PDF e disponibilă pe ecran mare. „Descarcă PDF" salvează sau trimite raportul.'} />
          </div>

          {hasEmployee && reportQuery.isError && (
            <QueryFeedback kind={report ? 'warning' : 'error'} message={report ? 'Nu am putut actualiza raportul. Este afișată ultima versiune încărcată.' : getErrorMessage(reportQuery.error, 'Nu am putut genera raportul.')} onRetry={() => void reportQuery.refetch()} isRetrying={reportQuery.isFetching} />
          )}

          {!wide ? (
            <section className={`${CARD} p-4`}>
              {report ? (
                <>
                  <div className="text-[15px] font-semibold text-ink">{getFullName(report.employee)}</div>
                  <div className="mt-1 text-[13px] tabular-nums text-ink-soft">
                    {fmtH(report.total_hours)} · {report.total_pay} RON brut
                  </div>
                </>
              ) : (
                hasEmployee && !reportQuery.isError ? (
                  <SkeletonView label="Se încarcă raportul…" className="flex flex-col gap-2 p-4">
                    <Skeleton className="h-3.5 w-40" />
                    <Skeleton className="h-3 w-24" />
                  </SkeletonView>
                ) : (
                  <Empty compact text={hasEmployee ? 'Raportul nu este disponibil.' : 'Alege un angajat ca să vezi raportul'} />
                )
              )}
            </section>
          ) : (
            // Forced to A4's exact ratio: PDFViewer is an iframe into the browser's PDF viewer, which would
            // letterbox the page and paint its own dark background around a differently shaped box.
            <div
              className={`mx-auto w-full overflow-hidden rounded-xl bg-white shadow-float-lg ${downloading ? 'animate-document-pulse' : ''}`}
              style={{ maxWidth: 760, aspectRatio: '210 / 297' }}
            >
              {report ? (
                <PDFViewer showToolbar={false} className="block h-full w-full border-0">
                  <ReportDocument report={report} includeTimeEntries={includeEntries} timeEntries={entries} />
                </PDFViewer>
              ) : (
                <div className="flex h-full items-center justify-center bg-surface text-[13px] text-ink-muted">
                  {hasEmployee && !reportQuery.isError ? (
                    <SkeletonView label="Se încarcă raportul…" className="flex h-full w-full flex-col gap-3 p-[8%]">
                      <Skeleton className="h-5 w-1/3" />
                      <Skeleton className="h-3 w-1/4" />
                      <Skeleton className="mt-4 h-3 w-full" />
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-3 w-5/6" />
                      <Skeleton className="h-3 w-full" />
                    </SkeletonView>
                  ) : hasEmployee ? (
                    'Raportul nu este disponibil.'
                  ) : (
                    'Alege un angajat ca să vezi raportul.'
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}