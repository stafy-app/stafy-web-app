interface QueryFeedbackProps {
  kind: 'loading' | 'error' | 'warning'
  message: string
  onRetry?: () => void
  isRetrying?: boolean
}

const TONE_CLASSES = {
  loading: 'text-[var(--color-ink-muted)]',
  error: 'bg-[var(--color-error-soft)] text-[var(--color-error)]',
  warning: 'bg-[var(--color-warning)]/10 text-[var(--color-ink-soft)]',
} as const

export function QueryFeedback({ kind, message, onRetry, isRetrying = false }: QueryFeedbackProps) {
  const isLoading = kind === 'loading'

  return (
    <div
      role={isLoading ? 'status' : 'alert'}
      aria-live={isLoading ? 'polite' : 'assertive'}
      className={`flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] px-4 py-3 text-[13px] ${TONE_CLASSES[kind]}`}
    >
      <div className="flex items-center gap-2">
        {isLoading && <span className="loading loading-spinner loading-sm" aria-hidden="true" />}
        <span>{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={isRetrying}
          className="btn btn-ghost btn-xs min-h-8"
        >
          {isRetrying ? 'Se reîncarcă…' : 'Încearcă din nou'}
        </button>
      )}
    </div>
  )
}
