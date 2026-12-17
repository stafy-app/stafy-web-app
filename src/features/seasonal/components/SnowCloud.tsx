import '@stafy/features/seasonal/seasonal.css'
import { useEffect, useId, useRef, useState } from 'react'

// A strip tiles every `P` px. Lobes are hand-placed ellipses of different sizes: big shallow lumps, deeper puffs and
// low gaps between them, so the underside reads as a real cloud bank and not a row of bubbles. The bottom of every lobe
// stays under ~14 px once scaled so titles are never covered.
// Everything below is drawn in a 1:1 design space and rendered at SCALE.
const SCALE = 0.6

interface CloudStrip {
  P: number
  e: [number, number, number, number][] // [x, cy, rx, ry]
}

const BACK: CloudStrip = {
  P: 400,
  e: [[30, 6, 30, 16], [80, 2, 24, 14], [120, 8, 26, 15], [170, 0, 30, 18], [225, 6, 22, 14], [265, 9, 28, 13], [320, 3, 26, 15], [365, 7, 22, 14]],
}
const FRONT: CloudStrip = {
  P: 320,
  e: [[24, 2, 24, 13], [60, 6, 18, 14], [94, 3, 22, 12], [128, 7, 14, 10], [160, -4, 28, 16], [205, 5, 20, 15], [240, 8, 15, 13], [276, 2, 24, 11], [306, 5, 16, 10]],
}

function Layer({ strip, front, seconds, id, width }: { strip: CloudStrip; front: boolean; seconds: number; id: string; width: number }) {
  const copies = Math.ceil(width / (strip.P * SCALE)) + 2
  return (
    <svg
      className={`cloud-layer ${front ? 'front' : 'back'} absolute left-0 top-0 overflow-visible`}
      width={copies * strip.P * SCALE}
      height={28 * SCALE}
      viewBox={`0 0 ${copies * strip.P} 28`}
      style={{ '--p': `${strip.P * SCALE}px`, animationDuration: `${seconds}s` } as React.CSSProperties}
    >
      <defs>
        {/* per puff: lit from above, shaded below, so every puff has volume and the overlaps read as separate puffs */}
        <radialGradient id={`${id}-g`} cx=".45" cy=".2" r=".9">
          {front ? (
            <>
              <stop offset="0" className="cloud-ft" />
              <stop offset=".55" className="cloud-fm" />
              <stop offset="1" className="cloud-fb" />
            </>
          ) : (
            <>
              <stop offset="0" className="cloud-bt" />
              <stop offset="1" className="cloud-bb" />
            </>
          )}
        </radialGradient>
        <g id={id}>
          <rect x="0" y="-30" width={strip.P + 1} height="36" className={front ? 'cloud-front' : 'cloud-back'} />
          {strip.e.map(([x, cy, rx, ry], i) => (
            <ellipse key={i} cx={x} cy={cy} rx={rx} ry={ry} fill={`url(#${id}-g)`} />
          ))}
        </g>
      </defs>
      {Array.from({ length: copies }, (_, k) => (
        <use key={k} href={`#${id}`} x={k * strip.P} />
      ))}
    </svg>
  )
}

/** A low snow cloud along the top edge: two layers of overlapping lobes sliding slowly; the snow starts from behind it. */
export function SnowCloud({ contained = false }: { contained?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const uid = useId().replace(/:/g, '')

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let frame = 0
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setWidth(el.clientWidth))
    })
    observer.observe(el)
    setWidth(el.clientWidth)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div ref={ref} aria-hidden="true" className={`motion-safe:animate-[cloud-drop_1100ms_var(--ease-out)_both] pointer-events-none inset-x-0 top-0 h-[22px] overflow-hidden ${contained ? 'absolute z-[4]' : 'fixed z-[36]'}`}>
      {width > 0 && (
        <>
          <Layer strip={BACK} front={false} seconds={contained ? 60 : 90} id={`${uid}b`} width={width} />
          <Layer strip={FRONT} front seconds={contained ? 38 : 55} id={`${uid}f`} width={width} />
        </>
      )}
    </div>
  )
}