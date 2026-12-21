import { useState, type ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { ADMIN_CONTROL, AdminField } from '@stafy/features/admin/components/ui/AdminField'
import { AdminSegmented } from '@stafy/features/admin/components/ui/AdminSegmented'
import { SeasonPreview } from '@stafy/features/seasonal/components/SeasonPreview'
import { AdminSheet, AdminSheetSection } from '@stafy/features/admin/components/ui/AdminSheet'
import { MonthDayField } from '@stafy/features/admin/components/MonthDayField'
import { useSaveSeason } from '@stafy/features/seasonal/hooks/useSaveSeason'
import { spanDays, within } from '@stafy/features/seasonal/calendar'
import { WINTER_MOMENTS } from '@stafy/features/seasonal/moments'
import type { MomentOverride, SeasonConfig } from '@stafy/features/seasonal/types'

const MODES: { value: SeasonConfig['mode']; label: string }[] = [
  { value: 'off', label: 'Oprit' },
  { value: 'auto', label: 'Automat' },
  { value: 'on', label: 'Pornit' },
]
const INTENSITIES: { value: SeasonConfig['intensity']; label: string }[] = [
  { value: 'usor', label: 'Ușor' },
  { value: 'moderat', label: 'Moderat' },
  { value: 'viscol', label: 'Viscol' },
]
const LIGHTS_STYLES: { value: SeasonConfig['lights_style']; label: string }[] = [
  { value: 'warm', label: 'Calde' },
  { value: 'color', label: 'Colorate' },
]
const MESSAGE_MODES: { value: SeasonConfig['message_mode']; label: string }[] = [
  { value: 'auto', label: 'Mesajul zilei' },
  { value: 'fixed', label: 'Text fix' },
]

const monthDay = (value: string) => new Date(2000, Number(value.slice(0, 2)) - 1, Number(value.slice(3))).toLocaleDateString('ro-RO', { day: 'numeric', month: 'short' })
const dayRange = (start: string, end: string) => (start === end ? monthDay(start) : `${monthDay(start)} – ${monthDay(end)}`)

/** How a moment fares against the others on the days they share: the shorter period shows, a tie goes to the earlier one in the list. */
function overlapNote(draft: SeasonConfig, id: string): string | null {
  const range = (moment: (typeof WINTER_MOMENTS)[number]) => {
    const override = draft.moments[moment.id]
    return { start: override?.start ?? moment.start, end: override?.end ?? moment.end, off: !!override?.off }
  }
  const mine = range(WINTER_MOMENTS.find((moment) => moment.id === id)!)
  const index = WINTER_MOMENTS.findIndex((moment) => moment.id === id)
  const wins: string[] = []
  const loses: string[] = []
  WINTER_MOMENTS.forEach((other, i) => {
    const theirs = range(other)
    if (other.id === id || theirs.off || !(within(mine.start, theirs.start, theirs.end) || within(theirs.start, mine.start, mine.end))) return
    const mineSpan = spanDays(mine.start, mine.end)
    const theirSpan = spanDays(theirs.start, theirs.end)
    ;(mineSpan < theirSpan || (mineSpan === theirSpan && index < i) ? wins : loses).push(other.label)
  })
  if (mine.off || (!wins.length && !loses.length)) return null
  return [
    wins.length && `În zilele comune apare doar acesta, nu ${wins.join(', ')}.`,
    loses.length && `În zilele comune apare ${loses.join(', ')}, nu acesta.`,
  ]
    .filter(Boolean)
    .join(' ')
}

type BoolKey = {
  [K in keyof SeasonConfig]: SeasonConfig[K] extends boolean ? K : never
}[keyof SeasonConfig]

const EFFECTS: { key: BoolKey; label: string; hint?: string }[] = [
  { key: 'snow', label: 'Ninsoare', hint: 'Iarna: fulgi pe tot ecranul.' },
  { key: 'cloud', label: 'Nor sus', hint: 'Iarna: ninsoarea pornește dintr-un nor pe marginea de sus.' },
  { key: 'interactive', label: 'Fulgii se feresc de cursor' },
  { key: 'frost_switch', label: 'Comutator zi/noapte cu fulgi', hint: 'Iarna.' },
  { key: 'lights', label: 'Ghirlandă de luminițe', hint: 'Sărbători.' },
  { key: 'hat', label: 'Căciulă de Moș pe logo', hint: 'Sărbători.' },
  { key: 'greeting', label: 'Felicitare pe Acasă', hint: 'Sărbători.' },
  { key: 'countdown', label: 'Numărătoare până la sărbători', hint: 'Doar în cardul de felicitare.' },
]

function Check({ checked, onChange, children, hint }: { checked: boolean; onChange: (value: boolean) => void; children: ReactNode; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-2 text-[14px]">
      <input type="checkbox" className="checkbox checkbox-sm mt-0.5" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>
        {children}
        {hint && <span className="block text-[13px] text-[var(--color-ink-soft)]">{hint}</span>}
      </span>
    </label>
  )
}

export function AdminSeasonsForm({ initial }: { initial: SeasonConfig }) {
  const [draft, setDraft] = useState(initial)
  const save = useSaveSeason()
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial)

  const patch = (changes: Partial<SeasonConfig>) => setDraft((current) => ({ ...current, ...changes }))
  const patchMoment = (id: string, changes: Partial<MomentOverride>) =>
    patch({ moments: { ...draft.moments, [id]: { ...draft.moments[id], ...changes, off: changes.off ?? draft.moments[id]?.off ?? false } } })

  return (
    <div className="flex flex-col gap-4">
      <SeasonPreview config={draft} />
      <AdminSheet>
        <AdminSheetSection title="Stare" caption="Un singur întrerupător oprește tot ce e sezonier, peste tot.">
          <div className="flex flex-col gap-4">
            <Check checked={draft.enabled} onChange={(enabled) => patch({ enabled })}>
              Sezoane în aplicație
            </Check>
            <AdminField label="Mod" hint="Automat urmărește perioadele de mai jos; Pornit le arată mereu, Oprit niciodată.">
              <AdminSegmented label="Mod" value={draft.mode} options={MODES} onChange={(mode) => patch({ mode })} />
            </AdminField>
          </div>
        </AdminSheetSection>

        <AdminSheetSection title="Perioade" caption="Se repetă în fiecare an. Poți trece peste Anul Nou.">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="flex flex-col gap-3">
              <div className="text-[14px] font-medium text-[var(--color-ink)]">Iarnă</div>
              <MonthDayField label="De la" value={draft.winter.start} onChange={(start) => patch({ winter: { ...draft.winter, start } })} />
              <MonthDayField label="Până la" value={draft.winter.end} onChange={(end) => patch({ winter: { ...draft.winter, end } })} />
            </div>
            <div className="flex flex-col gap-3">
              <div className="text-[14px] font-medium text-[var(--color-ink)]">Sărbători</div>
              <MonthDayField label="De la" value={draft.holidays.start} onChange={(start) => patch({ holidays: { ...draft.holidays, start } })} />
              <MonthDayField label="Până la" value={draft.holidays.end} onChange={(end) => patch({ holidays: { ...draft.holidays, end } })} />
            </div>
          </div>
        </AdminSheetSection>

        <AdminSheetSection title="Efecte" caption="Fiecare apare doar în perioada lui (iarnă sau sărbători).">
          <div className="flex flex-col gap-4">
            <div className="grid gap-3 sm:grid-cols-2">
              {EFFECTS.map(({ key, label, hint }) => (
                <Check key={key} checked={draft[key]} onChange={(value) => patch({ [key]: value })} hint={hint}>
                  {label}
                </Check>
              ))}
            </div>
            <div className="flex flex-wrap gap-6">
              <AdminField label="Intensitatea ninsorii">
                <AdminSegmented label="Intensitatea ninsorii" value={draft.intensity} options={INTENSITIES} onChange={(intensity) => patch({ intensity })} />
              </AdminField>
              <AdminField label="Luminițe">
                <AdminSegmented label="Luminițe" value={draft.lights_style} options={LIGHTS_STYLES} onChange={(lights_style) => patch({ lights_style })} />
              </AdminField>
            </div>
          </div>
        </AdminSheetSection>

        <AdminSheetSection title="Cine le vede" caption="Consola de admin le arată întotdeauna.">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-5">
              <Check checked={draft.audience.company} onChange={(company) => patch({ audience: { ...draft.audience, company } })}>
                Spațiul companiei
              </Check>
              <Check checked={draft.audience.personal} onChange={(personal) => patch({ audience: { ...draft.audience, personal } })}>
                Spațiul personal
              </Check>
              <Check checked={draft.audience.login} onChange={(login) => patch({ audience: { ...draft.audience, login } })}>
                Autentificare
              </Check>
            </div>
            <Check checked={draft.allow_opt_out} onChange={(allow_opt_out) => patch({ allow_opt_out })} hint="Apare comutatorul „Efecte” în Setări; alegerea rămâne pe dispozitiv.">
              Utilizatorii pot opri efectele
            </Check>
          </div>
        </AdminSheetSection>

        <AdminSheetSection title="Felicitare" caption="Textul din cardul de pe Acasă.">
          <div className="flex flex-col gap-4">
            <AdminField label="Ce se afișează">
              <AdminSegmented label="Ce se afișează" value={draft.message_mode} options={MESSAGE_MODES} onChange={(message_mode) => patch({ message_mode })} />
            </AdminField>

            {draft.message_mode === 'fixed' ? (
              <>
                <AdminField label="Titlu">
                  <input
                    className={`input input-sm w-full ${ADMIN_CONTROL}`}
                    maxLength={100}
                    value={draft.greeting_title}
                    onChange={(event) => patch({ greeting_title: event.target.value })}
                  />
                </AdminField>
                <AdminField label="Text">
                  <textarea
                    className={`textarea w-full ${ADMIN_CONTROL}`}
                    rows={3}
                    maxLength={400}
                    value={draft.greeting_text}
                    onChange={(event) => patch({ greeting_text: event.target.value })}
                  />
                </AdminField>
              </>
            ) : (
              <div className="divide-y divide-[var(--color-line)]">
                {WINTER_MOMENTS.map((moment) => {
                  const override = draft.moments[moment.id]
                  const start = override?.start ?? moment.start
                  const end = override?.end ?? moment.end
                  // A date equal to the built-in one is stored as "unchanged", so the override stays empty.
                  const setDate = (key: 'start' | 'end', value: string) => patchMoment(moment.id, { [key]: value === moment[key] ? null : value })
                  return (
                    <details key={moment.id} className="group py-3 first:pt-0 last:pb-0">
                      <summary className="flex cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
                        <ChevronRight aria-hidden className="size-4 shrink-0 text-[var(--color-ink-muted)] transition-transform group-open:rotate-90" />
                        <span className="text-[14px] font-medium text-[var(--color-ink)]">{moment.label}</span>
                        <span className="text-[13px] tabular-nums text-[var(--color-ink-soft)]">{dayRange(start, end)}</span>
                        {override?.off && <span className="ml-auto text-[13px] font-medium text-[var(--color-warning-text)]">Oprit</span>}
                      </summary>
                      <div className="flex flex-col gap-3 pb-1 pl-7 pt-3">
                        <Check checked={!override?.off} onChange={(shown) => patchMoment(moment.id, { off: !shown })}>
                          Afișat
                        </Check>
                        <div className="flex flex-wrap gap-4">
                          <MonthDayField label="De la" value={start} onChange={(value) => setDate('start', value)} />
                          <MonthDayField label="Până la" value={end} onChange={(value) => setDate('end', value)} />
                        </div>
                        {overlapNote(draft, moment.id) && <p className="m-0 text-[13px] text-[var(--color-ink-soft)]">{overlapNote(draft, moment.id)}</p>}
                        <input
                          aria-label={`${moment.label}, titlu`}
                          className={`input input-sm w-full ${ADMIN_CONTROL}`}
                          maxLength={100}
                          placeholder={moment.title}
                          value={override?.title ?? ''}
                          onChange={(event) => patchMoment(moment.id, { title: event.target.value || null })}
                        />
                        <textarea
                          aria-label={`${moment.label}, text`}
                          className={`textarea w-full ${ADMIN_CONTROL}`}
                          rows={2}
                          maxLength={400}
                          placeholder={moment.text}
                          value={override?.text ?? ''}
                          onChange={(event) => patchMoment(moment.id, { text: event.target.value || null })}
                        />
                      </div>
                    </details>
                  )
                })}
                <p className="pt-3 text-[13px] text-[var(--color-ink-soft)]">
                  Fiecare dată se poate muta; câmpurile goale folosesc textul implicit (apare ca exemplu în câmp). Unde două perioade se suprapun, o zi o câștigă cea mai scurtă.
                </p>
              </div>
            )}
          </div>
        </AdminSheetSection>
      </AdminSheet>

      <div className="flex justify-end gap-2">
        <button type="button" className="btn btn-ghost btn-sm" disabled={!dirty || save.isPending} onClick={() => setDraft(initial)}>
          Renunță
        </button>
        <button type="button" className="btn btn-primary btn-sm" disabled={!dirty || save.isPending} onClick={() => save.mutate(draft)}>
          {save.isPending ? 'Se salvează…' : 'Salvează'}
        </button>
      </div>
    </div>
  )
}
