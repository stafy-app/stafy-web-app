// Shared control styles for the signed-out screens (login, register, forgot password, complete-registration, onboarding).
// White field with a hairline border that lights up with the brand focus ring.
export const AUTH_CONTROL =
  'w-full h-11 rounded-xl border-line bg-surface text-[15px] transition-[border-color,box-shadow] duration-200 hover:border-ink-muted/50 focus:!border-primary focus:shadow-[var(--shadow-focus)] focus:!outline-none'

export const AUTH_INPUT = `input ${AUTH_CONTROL}`
export const AUTH_SELECT = `select ${AUTH_CONTROL}`

export const AUTH_LEGEND = 'fieldset-legend w-full text-[13px] font-semibold text-ink-soft'

export const AUTH_SUBMIT = 'btn btn-primary btn-lg mt-1 h-12 w-full rounded-xl text-[15px] font-semibold shadow-none'

export const AUTH_SECONDARY = 'btn btn-lg h-12 w-full rounded-xl text-[15px] font-semibold shadow-none'

export const AUTH_LINK = 'font-semibold text-primary-text no-underline hover:underline'
