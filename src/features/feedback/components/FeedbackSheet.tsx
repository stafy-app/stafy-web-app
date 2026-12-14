import { useState } from 'react'
import { Check } from 'lucide-react'
import { Sheet } from '@stafy/components/ui/Sheet'
import { Segmented } from '@stafy/components/ui/Segmented'
import { useProfile } from '@stafy/hooks/useProfile'
import { useTopBarState } from '@stafy/hooks/useTopBar'
import { useSendFeedback } from '@stafy/features/feedback/hooks/useSendFeedback'
import type { FeedbackInKind } from '@stafy/api/generated/endpoints/index.schemas'

const KINDS: { value: FeedbackInKind; label: string; placeholder: string }[] = [
  { value: 'bug', label: 'O problemă', placeholder: 'Ce s-a întâmplat? Ce încercai să faci când a apărut?' },
  { value: 'idea', label: 'O idee', placeholder: 'Ce ai vrea să facă Stafy mai bine sau altfel?' },
  { value: 'other', label: 'Altceva', placeholder: 'Scrie-ne orice. Citim fiecare mesaj.' },
]

interface FeedbackSheetProps {
  open: boolean
  onClose: () => void
}

/** Mount with a fresh `key` each time it opens: the form state lives here and must start empty. */
export function FeedbackSheet({ open, onClose }: FeedbackSheetProps) {
  const [kind, setKind] = useState<FeedbackInKind>('bug')
  const [message, setMessage] = useState('')
  const [attach, setAttach] = useState(true)
  const [sent, setSent] = useState(false)
  const { data: profile } = useProfile()
  const { title: pageName } = useTopBarState()
  const send = useSendFeedback()

  const current = KINDS.find((k) => k.value === kind) ?? KINDS[0]
  const valid = message.trim().length >= 3
  const context = `${pageName || 'Stafy'} · v${__APP_VERSION__}`

  function submit() {
    if (!valid || send.isPending) return
    send.mutate(
      {
        kind,
        message,
        page: attach ? pageName || undefined : undefined,
        app_version: attach ? __APP_VERSION__ : undefined,
      },
      { onSuccess: () => setSent(true) },
    )
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Feedback"
      size="sm"
      footer={
        sent ? (
          <div className="flex justify-end">
            <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
              Închide
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <span className="min-w-0 flex-1 truncate text-[12px] text-ink-muted">Răspundem pe {profile?.email}</span>
            <button type="button" className="btn btn-primary btn-sm" disabled={!valid || send.isPending} onClick={submit}>
              Trimite
            </button>
          </div>
        )
      }
    >
      {sent ? (
        <div className="px-2 py-5 text-center">
          <span className="mx-auto mb-3.5 flex h-[52px] w-[52px] items-center justify-center rounded-full bg-success-soft text-success">
            <Check className="h-6 w-6" />
          </span>
          <div className="mb-1.5 text-[17px] font-bold text-ink">Mulțumim!</div>
          <p className="mx-auto max-w-[300px] text-[13px] leading-[1.55] text-ink-soft">
            Am primit mesajul tău. {kind === 'bug' ? 'Ne uităm la problemă și' : 'Dacă avem întrebări,'} îți scriem pe email.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3.5 pt-0.5">
          <p className="text-[13px] leading-normal text-ink-muted">Ai dat de o eroare sau ai o idee? Ajunge direct la noi.</p>
          <Segmented
            full
            label="Despre ce e mesajul"
            value={kind}
            onChange={setKind}
            options={KINDS.map(({ value, label }) => ({ value, label }))}
          />
          <textarea
            aria-label="Mesajul tău"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => (e.metaKey || e.ctrlKey) && e.key === 'Enter' && submit()}
            placeholder={current.placeholder}
            rows={5}
            maxLength={2000}
            className="textarea textarea-bordered min-h-28 w-full resize-y text-[14px] leading-normal"
          />
          <label className="flex cursor-pointer select-none items-center gap-2 text-[12px] text-ink-muted">
            <input type="checkbox" className="checkbox checkbox-primary checkbox-xs" checked={attach} onChange={(e) => setAttach(e.target.checked)} />
            <span>Atașează pagina și versiunea</span>
            <span className={`ml-auto rounded-md bg-surface-2 px-2 py-0.5 font-mono text-[11px] ${attach ? '' : 'line-through opacity-45'}`}>
              {context}
            </span>
          </label>
        </div>
      )}
    </Sheet>
  )
}
