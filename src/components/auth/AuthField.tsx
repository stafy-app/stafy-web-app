import type { InputHTMLAttributes, ReactNode } from 'react'
import { AUTH_INPUT, AUTH_LEGEND } from './authStyles'

interface AuthFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: ReactNode
  /** Entrance stagger in ms; omit for no animation (fields that mount on interaction). */
  delay?: number
  /** Right end of the label row (e.g. "Ai uitat parola?"). */
  labelRight?: ReactNode
  /** Under the input (helper text, strength meter). */
  hint?: ReactNode
  /** Inside the input's right edge (e.g. show/hide button); the input gets right padding for it. */
  trailing?: ReactNode
}

export function AuthField({ label, delay, labelRight, hint, trailing, className = '', ...input }: AuthFieldProps) {
  return (
    <fieldset
      className={`fieldset ${delay === undefined ? '' : 'animate-fade-slide-in'}`}
      style={delay === undefined ? undefined : { animationDelay: `${delay}ms` }}
    >
      <legend className={AUTH_LEGEND}>
        {label}
        {labelRight}
      </legend>
      <div className="relative">
        <input {...input} className={`${AUTH_INPUT} ${trailing ? 'pr-11' : ''} ${className}`} />
        {trailing && <div className="absolute right-1.5 top-1.5">{trailing}</div>}
      </div>
      {hint}
    </fieldset>
  )
}
