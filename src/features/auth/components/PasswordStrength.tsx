import { passwordScore } from '@stafy/utils/passwordScore'

function message(password: string, score: number) {
  if (!password) return 'Minim 6 caractere.'
  if (password.length < 6) {
    const left = 6 - password.length
    return `Încă ${left} ${left === 1 ? 'caracter' : 'caractere'}.`
  }
  return score >= 4 ? 'Parolă puternică.' : 'Merge. O cifră sau o majusculă o face mai sigură.'
}

function barColor(score: number) {
  if (score <= 2) return 'bg-warning'
  if (score === 3) return 'bg-[color-mix(in_srgb,var(--color-success)_60%,var(--color-warning))]'
  return 'bg-success'
}

export function PasswordStrength({ password }: { password: string }) {
  const score = passwordScore(password)
  return (
    <div className="mt-1 flex flex-col gap-1.5">
      <div aria-hidden="true" className="flex gap-1">
        {[1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={`h-[3px] flex-1 rounded-full transition-colors duration-200 ${password && i <= score ? barColor(score) : 'bg-line-soft'}`}
          />
        ))}
      </div>
      {password && <p className="text-xs text-ink-muted">{message(password, score)}</p>}
    </div>
  )
}
