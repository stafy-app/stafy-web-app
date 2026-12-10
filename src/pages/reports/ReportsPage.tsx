import { useMemo, useState } from 'react'
import { PDFViewer, pdf } from '@react-pdf/renderer'
import { useTopBar } from '@stafy/hooks/useTopBar'
import { useTeamMembers } from '@stafy/hooks/useTeamMembers'
import { useEmployeeReport, useSetReportBonus, useClearReportBonus } from '@stafy/hooks/useReports'
import { useProfile } from '@stafy/hooks/useProfile'
import { useMediaQuery } from '@stafy/hooks/useMediaQuery'
import { useEmployeeTimeEntries } from '@stafy/hooks/useEmployeeTimeEntries'
import { getAdjacentPeriod, getCurrentPeriod } from '@stafy/utils/period'
import { PeriodBar } from '@stafy/components/dashboard/PeriodBar'
import { ReportEmployeePicker } from '@stafy/components/reports/ReportEmployeePicker'
import { BonusCard } from '@stafy/components/reports/BonusCard'
import { ReportDocument } from '@stafy/components/reports/ReportDocument'
import { showToast } from '@stafy/lib/toast'
import { ICONS } from '@stafy/lib/icons'
import { isCompanyManager } from '@stafy/utils/companyRole'
import { QueryFeedback } from '@stafy/components/shared/QueryFeedback'
import { getErrorMessage } from '@stafy/services/apiErrors'

export default function ReportsPage() {
  useTopBar({ title: 'Rapoarte', subtitle: 'Raportul lunar pentru fiecare angajat, gata de descărcat · toate sumele sunt brute' })

  const [period, setPeriod] = useState(getCurrentPeriod)
  const current = getCurrentPeriod()
  const isCurrentMonth = period.year === current.year && period.month === current.month

  const teamQuery = useTeamMembers(period.year, period.month)
  const { data: teamData } = teamQuery
  const members = useMemo(() => teamData?.data ?? [], [teamData])

  // No employee explicitly picked yet this session -> default to the roster's first
  // entry, computed at render time (not an effect) so switching months/employees
  // never needs a synchronizing setState.
  const [pickedEmployeeId, setPickedEmployeeId] = useState<number | null>(null)
  const selectedEmployeeId = pickedEmployeeId ?? members[0]?.user.id ?? null
  const hasEmployee = selectedEmployeeId !== null
  // Company shell: manager edits any row, including their own — same parity rule
  // as rates and AttendanceTab. Self-bonus is only hidden in the /me personal
  // shell (allowBonusEdit=false there). Backend set/clear accept self.
  const { data: profileData } = useProfile()
  const canEditBonus = isCompanyManager(profileData?.role)

  const [includeTimeEntries, setIncludeTimeEntries] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  // The live <PDFViewer> is an iframe into the browser's PDF viewer: phones (iOS above all)
  // don't render PDFs inline, and generating it twice (preview + download) is heavy there.
  // Below lg the preview is replaced by a summary and the download shares/saves the file.
  const showPreview = useMediaQuery('(min-width: 1024px)')

  const reportQuery = useEmployeeReport(selectedEmployeeId ?? 0, period.year, period.month, hasEmployee)
  const { data: report } = reportQuery
  const timeEntriesQuery = useEmployeeTimeEntries(
    selectedEmployeeId ?? 0,
    period.year,
    period.month,
    undefined,
    hasEmployee && includeTimeEntries,
  )
  const { data: timeEntriesData } = timeEntriesQuery
  const timeEntries = useMemo(() => timeEntriesData?.data ?? [], [timeEntriesData])

  const setBonusMutation = useSetReportBonus(selectedEmployeeId ?? 0, period.year, period.month)
  const clearBonusMutation = useClearReportBonus(selectedEmployeeId ?? 0, period.year, period.month)
  const canDownload = !!report && (!includeTimeEntries || !!timeEntriesData) && !isDownloading

  function goToPrevMonth() {
    setPeriod((p) => getAdjacentPeriod(p, -1))
  }

  function goToNextMonth() {
    setPeriod((p) => getAdjacentPeriod(p, 1))
  }

  async function handleDownload() {
    if (!canDownload) return
    setIsDownloading(true)
    try {
      const blob = await pdf(
        <ReportDocument report={report} includeTimeEntries={includeTimeEntries} timeEntries={timeEntries} />,
      ).toBlob()
      const fileName = `RA-${report.employee.last_name ?? 'angajat'}-${period.year}-${String(period.month).padStart(2, '0')}.pdf`
      // On phones, the native share sheet ("Salvează în Fișiere", WhatsApp, email) is the
      // reliable way to get a file out; fall back to a plain download if it's unavailable
      // or the browser rejects it (e.g. the user-gesture window expired during generation).
      if (!showPreview && typeof navigator.canShare === 'function') {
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
      // Deferred, not synchronous — revoking the object URL immediately after click() is
      // browser-timing-dependent and can cancel the download before it actually starts.
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      showToast('PDF descărcat.')
    } catch {
      showToast('Nu am putut genera PDF-ul.', { tone: 'danger' })
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-6 lg:flex-row">
      <div className="flex w-full flex-shrink-0 flex-col gap-4 lg:sticky lg:top-6 lg:w-[300px] lg:self-start">
        <PeriodBar
          year={period.year}
          month={period.month}
          isCurrentMonth={isCurrentMonth}
          onPrev={goToPrevMonth}
          onNext={goToNextMonth}
          onJumpToCurrent={() => setPeriod(getCurrentPeriod())}
          onJumpToMonth={(year, month) => setPeriod({ year, month })}
        />

        <div className="rounded-[var(--radius-lg)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)]">
          <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--color-ink-muted)]">
            Angajat
          </div>
          {teamQuery.isLoading && <QueryFeedback kind="loading" message="Se încarcă echipa…" />}
          {teamQuery.isError && (
            <QueryFeedback
              kind={teamData ? 'warning' : 'error'}
              message={teamData
                ? 'Nu am putut actualiza echipa. Sunt afișate ultimele date încărcate.'
                : getErrorMessage(teamQuery.error, 'Nu am putut încărca echipa.')}
              onRetry={() => void teamQuery.refetch()}
              isRetrying={teamQuery.isFetching}
            />
          )}
          {teamData && (members.length > 0 ? (
            <ReportEmployeePicker
              members={members}
              selectedEmployeeId={selectedEmployeeId}
              onSelect={setPickedEmployeeId}
            />
          ) : (
            <p className="text-[13px] text-[var(--color-ink-muted)]">Nu există angajați pentru care să generezi un raport.</p>
          ))}
        </div>

        <div className="rounded-[var(--radius-lg)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)]">
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              checked={includeTimeEntries}
              onChange={(e) => setIncludeTimeEntries(e.target.checked)}
              disabled={!hasEmployee}
              className="checkbox checkbox-sm mt-0.5"
            />
            <div>
              <div className="text-[13px] font-medium text-[var(--color-ink)]">Include listă pontaje</div>
              <div className="mt-0.5 text-[11px] text-[var(--color-ink-muted)]">
                Include în raport toate pontajele din lună.
              </div>
            </div>
          </label>
          {includeTimeEntries && timeEntriesQuery.isLoading && (
            <QueryFeedback kind="loading" message="Se încarcă pontajele pentru raport…" />
          )}
          {includeTimeEntries && timeEntriesQuery.isError && (
            <QueryFeedback
              kind={timeEntriesData ? 'warning' : 'error'}
              message={timeEntriesData
                ? 'Nu am putut actualiza lista pontajelor. Sunt afișate ultimele date încărcate.'
                : getErrorMessage(timeEntriesQuery.error, 'Nu am putut încărca lista pontajelor.')}
              onRetry={() => void timeEntriesQuery.refetch()}
              isRetrying={timeEntriesQuery.isFetching}
            />
          )}
        </div>

        <BonusCard
          key={`${selectedEmployeeId}-${period.year}-${period.month}`}
          bonus={report?.bonus}
          onSave={(amount, reason) => setBonusMutation.mutate({ amount, reason })}
          onClear={() => clearBonusMutation.mutate()}
          editable={canEditBonus}
        />

        {hasEmployee && reportQuery.isLoading && (
          <QueryFeedback kind="loading" message="Se generează raportul…" />
        )}
        {hasEmployee && reportQuery.isError && (
          <QueryFeedback
            kind={report ? 'warning' : 'error'}
            message={report
              ? 'Nu am putut actualiza raportul. Este afișată ultima versiune încărcată.'
              : getErrorMessage(reportQuery.error, 'Nu am putut genera raportul.')}
            onRetry={() => void reportQuery.refetch()}
            isRetrying={reportQuery.isFetching}
          />
        )}

        <button
          type="button"
          onClick={handleDownload}
          disabled={!canDownload}
          className="btn btn-primary w-full gap-2"
        >
          {isDownloading ? (
            <ICONS.loading className="h-4 w-4 animate-spin" />
          ) : (
            <ICONS.download className="h-4 w-4" />
          )}
          Descarcă PDF
        </button>
      </div>

      {!showPreview ? (
        <div className="rounded-[var(--radius-lg)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)]">
          <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--color-ink-muted)]">
            Raport
          </div>
          {report ? (
            <div className="text-[13px] text-[var(--color-ink-soft)]">
              <div className="text-[15px] font-semibold text-[var(--color-ink)]">
                {[report.employee.first_name, report.employee.last_name].filter(Boolean).join(' ')}
              </div>
              <div className="mt-1">
                {report.total_hours.toFixed(1)} h · {report.total_pay} RON brut
              </div>
              <div className="mt-2 text-[12px] text-[var(--color-ink-muted)]">
                Previzualizarea PDF e disponibilă pe ecran mare. Apasă „Descarcă PDF" ca să salvezi sau să trimiți raportul.
              </div>
            </div>
          ) : !hasEmployee ? (
            <div className="text-[13px] text-[var(--color-ink-muted)]">Alege un angajat ca să vezi raportul.</div>
          ) : reportQuery.isError ? (
            <div className="text-[13px] text-[var(--color-error)]">Raportul nu este disponibil.</div>
          ) : (
            <div className="text-[13px] text-[var(--color-ink-muted)]">Se încarcă raportul…</div>
          )}
        </div>
      ) : (
      <div className="min-w-0 flex-1">
        <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--color-ink-muted)]">
          Previzualizare PDF · A4 · sume brute
        </div>
        {/* Forced to A4's exact aspect ratio (210:297). PDFViewer is an <iframe> into the
            browser's own PDF viewer — if the box it fills isn't A4-shaped, that viewer
            letterboxes the page and paints its own (dark) background in the leftover space.
            Matching the ratio exactly leaves nothing for the browser to paint around it.
            No height cap and no nested scroll container here — AppLayout's <main> is
            already the page's one scrollable region (`overflow-y-auto`); a tall preview
            just makes the whole Reports page scroll, same as any other tall page content. */}
        <div
          className={`mx-auto w-full overflow-hidden rounded-[var(--radius-lg)] bg-white shadow-[var(--shadow-md)] ${
            isDownloading ? 'animate-document-pulse' : ''
          }`}
          style={{ maxWidth: 760, aspectRatio: '210 / 297' }}
        >
          {report ? (
            // `style` is typed to react-pdf's own document Style (not DOM CSSProperties),
            // even though it's spread straight onto the <iframe> at runtime — use
            // `className` instead, which is a plain string, to size/border it via Tailwind.
            <PDFViewer showToolbar={false} className="block h-full w-full border-0">
              <ReportDocument report={report} includeTimeEntries={includeTimeEntries} timeEntries={timeEntries} />
            </PDFViewer>
          ) : !hasEmployee ? (
            <div className="flex h-full items-center justify-center bg-[var(--color-surface)] text-[13px] text-[var(--color-ink-muted)]">
              Alege un angajat ca să vezi raportul.
            </div>
          ) : reportQuery.isError ? (
            <div className="flex h-full items-center justify-center bg-[var(--color-surface)] text-[13px] text-[var(--color-error)]">
              Raportul nu este disponibil.
            </div>
          ) : (
            <div className="flex h-full items-center justify-center bg-[var(--color-surface)] text-[13px] text-[var(--color-ink-muted)]">
              Se încarcă raportul…
            </div>
          )}
        </div>
      </div>
      )}
    </div>
  )
}
