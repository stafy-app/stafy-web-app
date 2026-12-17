import { ICONS } from '@stafy/lib/icons'

const POINTS = [
  { icon: ICONS.clock, text: 'Angajații își pontează orele din browser, în 60 de secunde.' },
  { icon: ICONS.tags, text: 'Tariful fiecărui angajat, pe fiecare activitate, se aplică singur.' },
  { icon: ICONS.download, text: 'Raportul de activitate pentru fiecare angajat, gata în PDF.' },
]

// Left half of login / register (desktop only): what Stafy does, on the same canvas as the form card.
export function AuthPitch() {
  return (
    <div className="hidden flex-1 flex-col justify-center px-12 xl:px-20 lg:flex">
      <h2 className="max-w-[480px] text-balance text-[clamp(30px,3.2vw,44px)] font-bold leading-[1.08] tracking-[-0.03em] text-ink">
        Finalul de lună nu mai trebuie să fie <span className="text-primary">o zi pierdută</span>.
      </h2>
      <ul className="my-10 flex max-w-[460px] flex-col gap-5">
        {POINTS.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-start gap-3.5 text-[15.5px] leading-normal text-ink-soft">
            <span className="mt-0.5 grid size-8 flex-none place-items-center rounded-[10px] bg-primary-soft text-primary-text">
              <Icon size={16} strokeWidth={2.2} aria-hidden="true" />
            </span>
            {text}
          </li>
        ))}
      </ul>
      <p className="text-sm text-ink-muted">45 de zile gratuit, cu toate funcțiile. Fără card.</p>
    </div>
  )
}
