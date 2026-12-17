import '@stafy/features/seasonal/seasonal.css'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { SeasonConfig } from '@stafy/features/seasonal/types'

// A thin string in the theme's line colour with small round bulbs, like a row of LEDs. No filters: each colour's glow is
// one radial gradient defined once, and the bulbs twinkle in 4 groups (4 animations, not dozens).
const PALETTES: Record<SeasonConfig['lights_style'], string[]> = {
  warm: ['#FFE3A8', '#FFC966', '#FFF1D6', '#FF9A3D'],
  color: ['#EE6B6B', '#F2C14E', '#4DBF8A', '#6EA6EC'],
}

interface Bulb {
  x: string
  y: string
  c: number
  /** Bulb radius; the glow and the little stem scale with it. */
  r: number
}

// Seeded, so the string looks hand-hung but is the same on every render.
function seeded(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function Garland({ palette, contained = false }: { palette: SeasonConfig['lights_style']; contained?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const uid = useId().replace(/:/g, '')
  const colors = PALETTES[palette]

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let frame = 0
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setWidth(Math.round(el.clientWidth / 8) * 8))
    })
    observer.observe(el)
    setWidth(el.clientWidth)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  const { path, groups } = useMemo(() => {
    const rand = seeded(7)
    const seg = width < 500 ? 120 : 180
    const top = 2
    const count = Math.max(1, Math.round(width / seg))
    const length = width / count
    let d = `M0,${top}`
    const groups: Bulb[][] = [[], [], [], []]
    let bulb = 0
    for (let s = 0; s < count; s++) {
      const x0 = s * length
      const x2 = x0 + length
      const sag = 7 + rand() * 7 // each swag hangs to its own depth
      const cx = x0 + length / 2 + (rand() - 0.5) * length * 0.18
      const cy = top + sag * 2
      d += ` Q${cx.toFixed(1)},${cy.toFixed(1)} ${x2.toFixed(1)},${top}`
      const per = Math.max(3, Math.round(length / 36))
      for (let i = 1; i <= per; i++) {
        const t = Math.min(0.97, Math.max(0.03, i / (per + 1) + (rand() - 0.5) * (0.7 / (per + 1)))) // uneven spacing
        const it = 1 - t
        groups[bulb % 4].push({
          x: (it * it * x0 + 2 * it * t * cx + t * t * x2).toFixed(1),
          y: (it * it * top + 2 * it * t * cy + t * t * top + 4 + rand() * 3).toFixed(1),
          c: Math.floor(rand() * colors.length),
          r: 2 + rand() * 1.2,
        })
        bulb++
      }
    }
    return { path: d, groups }
  }, [width, colors.length])

  return (
    <div ref={ref} aria-hidden="true" className={`motion-safe:animate-[cloud-drop_900ms_var(--ease-out)_both] pointer-events-none inset-x-0 top-0 h-8 ${contained ? 'absolute z-[5]' : 'fixed z-[37]'}`}>
      {width > 0 && (
        <svg width={width} height="32" viewBox={`0 0 ${width} 32`} className="block overflow-visible">
          <defs>
            {colors.map((color, i) => (
              <radialGradient key={color} id={`${uid}g${i}`}>
                <stop offset="0" stopColor={color} stopOpacity=".6" />
                <stop offset="1" stopColor={color} stopOpacity="0" />
              </radialGradient>
            ))}
          </defs>
          <path d={path} fill="none" strokeWidth="1" className="stroke-ink/35" />
          {groups.map((group, k) => (
            <g key={k} className="motion-safe:animate-[garland-twinkle_3.2s_ease-in-out_infinite]" style={{ animationDelay: `${-k * 0.8}s` }}>
              {group.map((b, i) => (
                <g key={i} transform={`translate(${b.x},${b.y})`}>
                  <circle r={b.r * 3.4} fill={`url(#${uid}g${b.c})`} />
                  <rect x="-1.1" y={-b.r * 1.25 - 2.2} width="2.2" height="2.4" rx=".6" className="fill-ink/45" />
                  <ellipse rx={b.r * 0.82} ry={b.r * 1.15} fill={colors[b.c]} />
                  <ellipse cx={-b.r * 0.25} cy={-b.r * 0.35} rx={b.r * 0.2} ry={b.r * 0.38} fill="#fff" opacity=".75" />
                </g>
              ))}
            </g>
          ))}
        </svg>
      )}
    </div>
  )
}