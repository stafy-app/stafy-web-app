import { useState } from 'react'
import { ICONS } from '@stafy/lib/icons'

interface EmployeeMenuProps {
  isActive: boolean
  canSuspend: boolean
  canRemove: boolean
  exportDisabled: boolean
  busy: boolean
  onRates: () => void
  onExport: () => void
  onSuspend: () => void
  onReactivate: () => void
  onRemove: () => void
}

const ITEM = 'flex items-center gap-2 text-[13px] disabled:opacity-50'

/** The ⋯ menu of the employee page. */
export function EmployeeMenu(props: EmployeeMenuProps) {
  const [confirming, setConfirming] = useState(false)
  const run = (fn: () => void) => (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.blur()
    fn()
  }

  return (
    <div className="dropdown dropdown-end">
      <div tabIndex={0} role="button" aria-label="Acțiuni angajat" className="btn btn-ghost btn-square btn-sm text-ink-soft">
        <ICONS.moreVertical className="size-4" />
      </div>
      <ul tabIndex={0} className="dropdown-content menu z-20 w-60 gap-0.5 rounded-xl bg-surface p-2 shadow-float ring-1 ring-line-soft">
        <li>
          <button type="button" onClick={run(props.onRates)} className={ITEM}>
            <ICONS.pencil className="size-3.5" />
            Tarife
          </button>
        </li>
        <li>
          <button type="button" disabled={props.exportDisabled} onClick={run(props.onExport)} className={ITEM}>
            <ICONS.download className="size-3.5" />
            Exportă pontajele (CSV)
          </button>
        </li>
        {(props.canSuspend || props.canRemove) && <div className="my-1 h-px bg-line-soft" />}
        {props.canSuspend && (
          <li>
            {props.isActive ? (
              <button
                type="button"
                disabled={props.busy}
                onClick={run(props.onSuspend)}
                className={ITEM}
                title="Blochează accesul în firmă și eliberează un loc. Datele rămân; îl poți reactiva oricând."
              >
                <ICONS.userX className="size-3.5" />
                Suspendă temporar
              </button>
            ) : (
              <button type="button" disabled={props.busy} onClick={run(props.onReactivate)} className={ITEM}>
                <ICONS.userCheck className="size-3.5" />
                Reactivează
              </button>
            )}
          </li>
        )}
        {props.canRemove && (
          <li>
            {confirming ? (
              <div className="flex items-center justify-between gap-2 px-1 py-1 text-[13px]">
                <span className="text-ink-muted">Sigur?</span>
                <span className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={props.busy}
                    onClick={run(() => {
                      setConfirming(false)
                      props.onRemove()
                    })}
                    className="font-semibold text-error disabled:opacity-50"
                  >
                    Da, scoate
                  </button>
                  <button type="button" onClick={run(() => setConfirming(false))} className="text-ink-muted">
                    Renunță
                  </button>
                </span>
              </div>
            ) : (
              <button
                type="button"
                disabled={props.busy}
                onClick={() => setConfirming(true)}
                className={`${ITEM} text-error`}
                title="Persoana revine în spațiul ei personal. Pontajele făcute în firmă rămân în firmă."
              >
                <ICONS.userX className="size-3.5" />
                Scoate din echipă
              </button>
            )}
          </li>
        )}
      </ul>
    </div>
  )
}
