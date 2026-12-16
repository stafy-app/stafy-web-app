// 0 = under 6 characters (Firebase minimum), 1-4 = longer / has a digit / has a symbol or capital. Pure UI hint, never enforced.
export function passwordScore(password: string): number {
  if (password.length < 6) return 0
  return (
    1 +
    (password.length >= 10 ? 1 : 0) +
    (/\d/.test(password) ? 1 : 0) +
    (/[^A-Za-z0-9]/.test(password) || /[A-Z]/.test(password) ? 1 : 0)
  )
}
