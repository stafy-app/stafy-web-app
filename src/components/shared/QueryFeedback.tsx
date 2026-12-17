import { AlertCircle, CloudOff, RefreshCw } from 'lucide-react'

interface QueryFeedbackProps {
  kind: 'loading' | 'error' | 'warning'
  message: string
  onRetry?: () => void
  isRetrying?: boolean
  /** Floats over the page (frosted, shadow) instead of sitting in the flow; for notices that must not push content down. */
  floating?: boolean
}

const TONE_CLASSES = {
  loading: 'text-ink-muted',
  error: 'bg-error-soft text-error ring-1 ring-error/20',
  warning: 'bg-warning/10 text-ink-soft ring-1 ring-warning/25',
} as const

/** A warning reads "Nu am putut actualiza X. Sunt afișate ultimele date încărcate.": the first sentence becomes the title. */
function splitWarning(message: string): [string, string | null] {
  const i = message.indexOf('. ')
  return i > 0 ? [message.slice(0, i), message.slice(i + 2)] : [message, null]
}

export function QueryFeedback({ kind, message, onRetry, isRetrying = false, floating = false }: QueryFeedbackProps) {
  const isLoading = kind === 'loading'
  const [title, detail] = kind === 'warning' ? splitWarning(message) : [message, null]
  const Icon = kind === 'error' ? AlertCircle : CloudOff

  return (
    <div
      role={isLoading ? 'status' : 'alert'}
      aria-live={isLoading ? 'polite' : 'assertive'}
      className={`flex items-center gap-3 rounded-2xl px-3.5 py-3 text-[13px] ${
        floating ? 'frosted shadow-float-lg text-ink-soft' : TONE_CLASSES[kind]
      }`}
    >
      {isLoading ? (
        <span className="loading loading-spinner loading-sm shrink-0" aria-hidden="true" />
      ) : (
        <span
          aria-hidden="true"
          className={`flex size-8 shrink-0 items-center justify-center rounded-full ${kind === 'error' ? 'bg-error/15' : 'bg-warning/15 text-warning'}`}
        >
          <Icon className="size-4" />
        </span>
      )}
      <div className="min-w-0 flex-1 leading-snug">
        <div className={detail ? 'font-semibold text-ink' : ''}>{title}</div>
        {detail && <div className="mt-px text-xs text-ink-muted">{detail}</div>}
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={isRetrying}
          aria-label={isRetrying ? 'Se reîncarcă' : 'Încearcă din nou'}
          className="btn btn-sm h-9 shrink-0 gap-1.5 rounded-full border-line bg-surface px-3 text-ink-soft shadow-none hover:bg-surface-2 max-sm:size-9 max-sm:p-0"
        >
          <RefreshCw aria-hidden="true" className={`size-3.5 ${isRetrying ? 'animate-spin' : ''}`} />
          <span className="max-sm:hidden">{isRetrying ? 'Se reîncarcă…' : 'Încearcă din nou'}</span>
        </button>
      )}
    </div>
  )
}
