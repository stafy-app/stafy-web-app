import { useEffect, useRef } from 'react'
import type { SeasonConfig } from '@stafy/features/seasonal/types'

// One flake is drawn once into a soft-edged sprite, then only drawImage: no per-frame arcs or colour strings.
// Three depth layers, fewer flakes on phones and weak devices, adaptive quality (drops flakes when frames run
// long), ~30 fps on weak devices, paused while the tab is hidden.
const SNOW_COUNT = { usor: 40, moderat: 95, viscol: 200 }
const LAYER_ALPHA = { dark: [0.4, 0.68, 0.95], light: [0.32, 0.5, 0.72] }

const isLightTheme = () => document.documentElement.getAttribute('data-theme') !== 'stafy-dark'

function makeFlakeSprite(light: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 32
  const g = canvas.getContext('2d')!
  const color = light ? '118,144,186' : '255,255,255'
  const gradient = g.createRadialGradient(16, 16, 0, 16, 16, 16)
  gradient.addColorStop(0, `rgba(${color},1)`)
  gradient.addColorStop(0.42, `rgba(${color},.92)`)
  gradient.addColorStop(1, `rgba(${color},0)`)
  g.fillStyle = gradient
  g.fillRect(0, 0, 32, 32)
  return canvas
}

function deviceBudget() {
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  const weak = (nav.hardwareConcurrency || 8) <= 4 || (nav.deviceMemory || 8) <= 4 || !!nav.connection?.saveData
  return { coarse, weak, factor: (coarse ? 0.55 : 1) * (weak ? 0.65 : 1) }
}

interface Flake {
  x: number
  y: number
  z: number
  layer: number
  s: number
  vx: number
  vy: number
  ph: number
  phs: number
}

interface SnowfallProps {
  intensity: SeasonConfig['intensity']
  interactive: boolean
  /** Flakes start from behind the cloud and fade in over the first pixels. */
  fromCloud: boolean
  /** Fill the parent (a card or dialog) instead of the screen; it pauses while off screen. */
  contained?: boolean
}

/** Full-screen snow on a canvas, under dialogs and above the page. Pointer-transparent; flakes avoid the cursor. */
export function Snowfall({ intensity, interactive, fromCloud, contained = false }: SnowfallProps) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d', { alpha: true, desynchronized: true })
    if (!canvas || !ctx) return

    const host = contained ? canvas.parentElement : null
    if (contained && !host) return
    const budget = deviceBudget()
    const canInteract = interactive && !budget.coarse
    let w = 0
    let h = 0
    let raf = 0
    let last = 0
    let running = false
    let visible = true
    let skip = false

    let light = isLightTheme()
    let sprite = makeFlakeSprite(light)
    const themeObserver = new MutationObserver(() => {
      const next = isLightTheme()
      if (next !== light) {
        light = next
        sprite = makeFlakeSprite(next)
      }
    })
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

    const resize = () => {
      const dpr = Math.min(contained ? 2 : 1.5, window.devicePixelRatio || 1)
      w = host ? host.clientWidth : window.innerWidth
      h = host ? host.clientHeight : window.innerHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const area = Math.min(1.3, Math.max(0.3, (w * h) / (1440 * 900)))
    const total = Math.max(12, Math.round(SNOW_COUNT[intensity] * area * budget.factor))
    let active = total // how many are drawn now (shrinks if the device cannot keep up)
    const wind = intensity === 'viscol' ? 1.1 : intensity === 'moderat' ? 0.25 : 0.1
    const fast = intensity === 'viscol'

    const reset = (f: Flake, anyY: boolean) => {
      const z = Math.random() ** 1.6 * 0.8 + 0.2 // more flakes far away
      f.x = Math.random() * w
      f.y = anyY ? Math.random() * h : fromCloud ? 9 + Math.random() * 9 : -8
      f.z = z
      f.layer = z < 0.45 ? 0 : z < 0.75 ? 1 : 2
      f.s = (0.8 + z * (fast ? 2.2 : 2.8)) * 2.6 // sprite size (its soft edge is larger than the flake)
      f.vy = 0.35 + z * (fast ? 2.1 : 1.15)
      f.ph = Math.random() * 6.2832
      f.phs = 0.01 + Math.random() * 0.025
      f.vx = 0
      return f
    }
    const flakes: Flake[] = Array.from({ length: total }, () => reset({} as Flake, true))

    const mouse = { x: -1e4, y: -1e4, vx: 0, vy: 0, lx: null as number | null, ly: null as number | null, on: false }
    const onMove = (e: PointerEvent) => {
      let x = e.clientX
      let y = e.clientY
      if (host) {
        const rect = canvas.getBoundingClientRect()
        x -= rect.left
        y -= rect.top
      }
      if (mouse.lx != null && mouse.ly != null) {
        mouse.vx = x - mouse.lx
        mouse.vy = y - mouse.ly
      }
      mouse.lx = mouse.x = x
      mouse.ly = mouse.y = y
      mouse.on = true
    }
    const onLeave = () => {
      mouse.on = false
      mouse.lx = mouse.ly = null
    }
    if (canInteract) {
      window.addEventListener('pointermove', onMove, { passive: true })
      document.addEventListener('pointerleave', onLeave)
    }

    const R = 110
    const R2 = R * R
    let acc = 0
    let frames = 0
    const frame = (t: number) => {
      if (!running) return
      raf = requestAnimationFrame(frame)
      skip = !skip
      if (budget.weak && skip) return // ~30 fps on weak devices
      const ms = last ? t - last : 16.67
      last = t
      const dt = Math.min(3, ms / 16.67)
      // adaptive quality: every ~45 frames, if the average passes 24 ms, drop a quarter of the flakes
      acc += ms
      frames++
      if (frames === 45) {
        if (acc / frames > (budget.weak ? 40 : 24) && active > total * 0.3) active = Math.floor(active * 0.75)
        acc = 0
        frames = 0
      }

      ctx.clearRect(0, 0, w, h)
      mouse.vx *= 0.9
      mouse.vy *= 0.9
      const near = canInteract && mouse.on
      for (let i = 0; i < active; i++) {
        const f = flakes[i]
        f.ph += f.phs * dt
        if (near) {
          const dx = f.x - mouse.x
          const dy = f.y - mouse.y
          const d2 = dx * dx + dy * dy
          if (d2 < R2) {
            const d = Math.sqrt(d2) || 1
            const k = 1 - d / R
            f.vx += (dx / d) * k * 0.9 * f.z + mouse.vx * 0.035 * k
            f.y += (dy / d) * k * 1.2 * f.z * dt + mouse.vy * 0.03 * k
          }
        }
        f.vx *= 0.95
        f.x += (Math.sin(f.ph) * 0.45 * f.z + wind * f.z + f.vx) * dt
        f.y += f.vy * dt
        if (f.y > h + 10) reset(f, false)
        if (f.x > w + 10) f.x = -10
        else if (f.x < -10) f.x = w + 10
      }
      const alpha = LAYER_ALPHA[light ? 'light' : 'dark']
      for (let layer = 0; layer < 3; layer++) {
        ctx.globalAlpha = alpha[layer]
        for (let i = 0; i < active; i++) {
          const f = flakes[i]
          if (f.layer !== layer) continue
          const s = f.s
          // leaving the cloud, a flake fades in over the first ~30 px; the rest uses the layer's opacity
          if (fromCloud && f.y < 38) {
            ctx.globalAlpha = alpha[layer] * Math.max(0, Math.min(1, (f.y - 8) / 30))
            ctx.drawImage(sprite, f.x - s / 2, f.y - s / 2, s, s)
            ctx.globalAlpha = alpha[layer]
          } else {
            ctx.drawImage(sprite, f.x - s / 2, f.y - s / 2, s, s)
          }
        }
      }
      ctx.globalAlpha = 1
    }
    const start = () => {
      if (running || !visible || document.hidden) return
      running = true
      last = 0
      raf = requestAnimationFrame(frame)
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }
    const onVisibility = () => (document.hidden ? stop() : start())
    document.addEventListener('visibilitychange', onVisibility)

    let resizeFrame = 0
    const onResize = () => {
      cancelAnimationFrame(resizeFrame)
      resizeFrame = requestAnimationFrame(resize)
    }
    let resizeObserver: ResizeObserver | null = null
    let intersection: IntersectionObserver | null = null
    if (host) {
      resizeObserver = new ResizeObserver(onResize)
      resizeObserver.observe(host)
      intersection = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        if (visible) start()
        else {
          stop()
          ctx.clearRect(0, 0, w, h)
        }
      })
      intersection.observe(host)
    } else {
      window.addEventListener('resize', onResize)
    }
    start()

    return () => {
      stop()
      cancelAnimationFrame(resizeFrame)
      themeObserver.disconnect()
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', onVisibility)
      resizeObserver?.disconnect()
      intersection?.disconnect()
      window.removeEventListener('resize', onResize)
    }
  }, [intensity, interactive, fromCloud, contained])

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none inset-0 ${contained ? 'absolute z-[3]' : 'fixed z-[35]'}`} />
}
