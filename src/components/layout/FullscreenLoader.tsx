import '@stafy/components/layout/layout.css'
import logoMark from '@stafy/assets/stafy-icon.png'

/** Loader of the session gates (before any page exists): the Stafy mark breathing over a soft glow, three dots orbiting it. */
export function FullscreenLoader() {
  return (
    <div role="status" className="flex min-h-screen items-center justify-center bg-page">
      <span className="sr-only">Se încarcă</span>
      <div aria-hidden className="relative grid size-24 place-items-center">
        <span className="motion-safe:animate-[loader-pulse_1.6s_ease-in-out_infinite] absolute inset-3 rounded-full bg-primary/25 blur-xl" />
        <div className="motion-safe:animate-[spin_2.4s_linear_infinite] absolute inset-0">
          {[
            ['rotate-0', 'opacity-100'],
            ['rotate-[120deg]', 'opacity-60'],
            ['rotate-[240deg]', 'opacity-30'],
          ].map(([turn, fade]) => (
            <span key={turn} className={`absolute inset-0 ${turn}`}>
              <span className={`absolute left-1/2 top-0 size-1.5 -translate-x-1/2 rounded-full bg-primary ${fade}`} />
            </span>
          ))}
        </div>
        <img src={logoMark} alt="" className="motion-safe:animate-[loader-pulse_1.6s_ease-in-out_infinite] relative size-12 rounded-2xl" />
      </div>
    </div>
  )
}