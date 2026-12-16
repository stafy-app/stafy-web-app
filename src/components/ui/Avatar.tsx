import { getInitials } from '@stafy/utils/initials'

interface AvatarProps {
  firstName?: string | null
  lastName?: string | null
  size?: number
  /** Grows slightly when its row (a `group`) is hovered. */
  lift?: boolean
}

/** Initials in a soft primary circle. */
export function Avatar({ firstName, lastName, size = 32, lift }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}
      className={`flex shrink-0 items-center justify-center rounded-full bg-primary-soft font-bold text-primary-text ${
        lift ? 'transition-[scale] duration-200 ease-[var(--ease-out)] group-hover:scale-[1.04] motion-reduce:transition-none' : ''
      }`}
    >
      {getInitials(firstName, lastName)}
    </span>
  )
}
