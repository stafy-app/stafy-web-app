import { useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { ICONS } from '@stafy/lib/icons'
import { AuthField } from './AuthField'

interface AuthPasswordProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode
  delay?: number
  labelRight?: ReactNode
  hint?: ReactNode
}

export function AuthPassword(props: AuthPasswordProps) {
  const [show, setShow] = useState(false)
  const Icon = show ? ICONS.eyeOff : ICONS.eye
  return (
    <AuthField
      {...props}
      type={show ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          onClick={() => setShow(!show)}
          aria-label={show ? 'Ascunde parola' : 'Arată parola'}
          className="grid size-[34px] place-items-center rounded-[10px] text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink"
        >
          <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
        </button>
      }
    />
  )
}
