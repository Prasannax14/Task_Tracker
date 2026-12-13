import { memo } from 'react'
import SakuraBackground from './SakuraBackground.jsx'
import { useBackground } from './BackgroundContext.jsx'

const COUNT_FRAC = { low: 0.45, medium: 0.75, high: 1 }
const OPACITY_MULT = { low: 0.72, medium: 1, high: 1.15 }

function sliceFor(list, intensity) {
  const count = Math.max(4, Math.round(list.length * (COUNT_FRAC[intensity] ?? 0.75)))
  const items = list.slice(0, count)
  return { items, mobileCap: Math.ceil(items.length / 2) }
}

const FIREFLIES = Array.from({ length: 24 }, (_, i) => {
  const dirX = i % 2 === 0 ? 1 : -1
  const dirY = i % 3 === 0 ? 1 : -1
  return {
    id: i,
    left: `${(6 + Math.random() * 88).toFixed(2)}%`,
    top: `${(8 + Math.random() * 84).toFixed(2)}%`,
    size: Math.round(4 + Math.random() * 4),
    fx: `${Math.round((12 + Math.random() * 24) * dirX)}px`,
    fy: `${Math.round((14 + Math.random() * 24) * dirY)}px`,
    floatSec: 4.5 + Math.random() * 4,
    glowSec: 2.4 + Math.random() * 2.4,
    delay: `${(-Math.random() * 6).toFixed(2)}s`,
    opacity: 0.55 + Math.random() * 0.35,
  }
})

const STARS = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  left: `${(3 + Math.random() * 94).toFixed(2)}%`,
  top: `${(4 + Math.random() * 88).toFixed(2)}%`,
  size: Math.round(6 + Math.random() * 7),
  durationSec: 2.6 + Math.random() * 3.2,
  delay: `${(-Math.random() * 5).toFixed(2)}s`,
  minOpacity: 0.15 + Math.random() * 0.2,
  maxOpacity: 0.65 + Math.random() * 0.3,
}))

const FLAKES = Array.from({ length: 28 }, (_, i) => {
  const dir = i % 2 === 0 ? 1 : -1
  return {
    id: i,
    left: `${((i * 3.6 + Math.random() * 3.5) % 98).toFixed(2)}%`,
    size: Math.round(4 + Math.random() * 7),
    durationSec: 10 + Math.random() * 9,
    swaySec: 3.2 + Math.random() * 2.4,
    delay: `${(-Math.random() * 16).toFixed(2)}s`,
    sway: `${Math.round((10 + Math.random() * 16) * dir)}px`,
    opacity: 0.45 + Math.random() * 0.4,
  }
})

const RAINDROPS = Array.from({ length: 36 }, (_, i) => ({
  id: i,
  left: `${((i * 3 + Math.random() * 3) % 108).toFixed(2)}%`,
  height: Math.round(18 + Math.random() * 16),
  durationSec: 1.2 + Math.random() * 0.9,
  delay: `${(-Math.random() * 3).toFixed(2)}s`,
  opacity: 0.32 + Math.random() * 0.28,
}))

const BUBBLES = Array.from({ length: 22 }, (_, i) => {
  const dir = i % 2 === 0 ? 1 : -1
  return {
    id: i,
    left: `${(5 + Math.random() * 90).toFixed(2)}%`,
    size: Math.round(10 + Math.random() * 18),
    durationSec: 11 + Math.random() * 9,
    delay: `${(-Math.random() * 16).toFixed(2)}s`,
    drift: `${Math.round((12 + Math.random() * 20) * dir)}px`,
    opacity: 0.35 + Math.random() * 0.35,
  }
})

const LEAVES = Array.from({ length: 22 }, (_, i) => {
  const dir = i % 2 === 0 ? 1 : -1
  return {
    id: i,
    left: `${((i * 4.5 + Math.random() * 4) % 97).toFixed(2)}%`,
    size: Math.round(13 + Math.random() * 9),
    fallSec: 11 + Math.random() * 8,
    swaySec: 3.2 + Math.random() * 2.4,
    delay: `${(-Math.random() * 16).toFixed(2)}s`,
    sway: `${Math.round((18 + Math.random() * 24) * dir)}px`,
    spin: `${Math.round((200 + Math.random() * 220) * dir)}deg`,
    opacity: 0.55 + Math.random() * 0.35,
    variant: i % 2,
  }
})

function FirefliesLayer({ intensity, speedMult, opMult }) {
  const { items, mobileCap } = sliceFor(FIREFLIES, intensity)
  return (
    <div className="sakura-layer motion-reduce:hidden pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {items.map((f, idx) => (
        <span
          key={f.id}
          className={`animate-firefly-float absolute ${idx >= mobileCap ? 'hidden md:block' : 'block'}`}
          style={{
            left: f.left,
            top: f.top,
            '--fx': f.fx,
            '--fy': f.fy,
            '--f-duration': `${(f.floatSec * speedMult).toFixed(2)}s`,
            '--f-delay': f.delay,
          }}
        >
          <span
            className="animate-firefly-glow block rounded-full bg-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.75)] dark:bg-amber-300 dark:shadow-[0_0_12px_rgba(252,211,77,0.85)]"
            style={{
              width: `${f.size}px`,
              height: `${f.size}px`,
              '--g-duration': `${(f.glowSec * speedMult).toFixed(2)}s`,
              '--f-delay': f.delay,
              '--f-opacity': Math.min(0.95, f.opacity * opMult).toFixed(2),
            }}
          />
        </span>
      ))}
    </div>
  )
}

function StarryNightLayer({ intensity, speedMult, opMult }) {
  const { items, mobileCap } = sliceFor(STARS, intensity)
  return (
    <div className="sakura-layer motion-reduce:hidden pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {items.map((s, idx) => (
        <span
          key={s.id}
          className={`animate-star-twinkle absolute text-indigo-500/80 dark:text-slate-100 ${
            idx >= mobileCap ? 'hidden md:block' : 'block'
          }`}
          style={{
            left: s.left,
            top: s.top,
            width: `${s.size}px`,
            height: `${s.size}px`,
            '--s-duration': `${(s.durationSec * speedMult).toFixed(2)}s`,
            '--s-delay': s.delay,
            '--s-min': s.minOpacity.toFixed(2),
            '--s-max': Math.min(0.95, s.maxOpacity * opMult).toFixed(2),
          }}
        >
          <svg viewBox="0 0 24 24" className="size-full fill-current">
            <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2L12 2Z" />
          </svg>
        </span>
      ))}
      <span
        className="animate-shooting-star absolute top-[14%] right-[12%] h-0.5 w-20 rounded-full bg-gradient-to-l from-transparent via-indigo-400 to-indigo-600 dark:via-sky-200 dark:to-white"
        style={{ animationDuration: `${(9 * speedMult).toFixed(2)}s` }}
      />
    </div>
  )
}

function SnowfallLayer({ intensity, speedMult, opMult }) {
  const { items, mobileCap } = sliceFor(FLAKES, intensity)
  return (
    <div className="sakura-layer motion-reduce:hidden pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {items.map((f, idx) => (
        <span
          key={f.id}
          className={`animate-snow-fall absolute top-0 ${idx >= mobileCap ? 'hidden md:block' : 'block'}`}
          style={{
            left: f.left,
            '--snow-duration': `${(f.durationSec * speedMult).toFixed(2)}s`,
            '--snow-delay': f.delay,
            '--snow-opacity': Math.min(0.95, f.opacity * opMult).toFixed(2),
          }}
        >
          <span
            className="animate-snow-sway block rounded-full bg-sky-400/70 blur-[0.5px] dark:bg-white/85"
            style={{
              width: `${f.size}px`,
              height: `${f.size}px`,
              '--snow-sway': f.sway,
              '--snow-sway-duration': `${(f.swaySec * speedMult).toFixed(2)}s`,
              '--snow-delay': f.delay,
            }}
          />
        </span>
      ))}
    </div>
  )
}

function RainLayer({ intensity, speedMult, opMult }) {
  const { items, mobileCap } = sliceFor(RAINDROPS, intensity)
  return (
    <div className="sakura-layer motion-reduce:hidden pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {items.map((r, idx) => (
        <span
          key={r.id}
          className={`animate-rain-fall absolute top-0 w-px rounded-full bg-gradient-to-b from-transparent via-sky-500/70 to-blue-600/80 dark:via-sky-300/60 dark:to-sky-100/80 ${
            idx >= mobileCap ? 'hidden md:block' : 'block'
          }`}
          style={{
            left: r.left,
            height: `${r.height}px`,
            '--rain-duration': `${(r.durationSec * speedMult).toFixed(2)}s`,
            '--rain-delay': r.delay,
            '--rain-opacity': Math.min(0.9, r.opacity * opMult).toFixed(2),
          }}
        />
      ))}
    </div>
  )
}

function BubblesLayer({ intensity, speedMult, opMult }) {
  const { items, mobileCap } = sliceFor(BUBBLES, intensity)
  return (
    <div className="sakura-layer motion-reduce:hidden pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {items.map((b, idx) => (
        <span
          key={b.id}
          className={`animate-bubble-rise absolute top-0 rounded-full border border-sky-400/50 bg-sky-200/25 shadow-[inset_0_1px_4px_rgba(255,255,255,0.65)] dark:border-sky-200/35 dark:bg-sky-100/10 ${
            idx >= mobileCap ? 'hidden md:block' : 'block'
          }`}
          style={{
            left: b.left,
            width: `${b.size}px`,
            height: `${b.size}px`,
            '--bubble-duration': `${(b.durationSec * speedMult).toFixed(2)}s`,
            '--bubble-delay': b.delay,
            '--bubble-drift': b.drift,
            '--bubble-opacity': Math.min(0.9, b.opacity * opMult).toFixed(2),
          }}
        />
      ))}
    </div>
  )
}

function AutumnLeavesLayer({ intensity, speedMult, opMult }) {
  const { items, mobileCap } = sliceFor(LEAVES, intensity)
  return (
    <div className="sakura-layer motion-reduce:hidden pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {items.map((l, idx) => (
        <span
          key={l.id}
          className={`animate-leaf-fall absolute top-0 ${idx >= mobileCap ? 'hidden md:block' : 'block'}`}
          style={{
            left: l.left,
            '--leaf-duration': `${(l.fallSec * speedMult).toFixed(2)}s`,
            '--leaf-delay': l.delay,
            '--leaf-opacity': Math.min(0.95, l.opacity * opMult).toFixed(2),
          }}
        >
          <span
            className={`animate-leaf-tumble block ${
              l.variant === 0
                ? 'text-orange-500 dark:text-orange-400'
                : 'text-amber-600 dark:text-amber-300'
            }`}
            style={{
              width: `${l.size}px`,
              height: `${l.size}px`,
              '--leaf-sway-duration': `${(l.swaySec * speedMult).toFixed(2)}s`,
              '--leaf-delay': l.delay,
              '--leaf-sway': l.sway,
              '--leaf-spin': l.spin,
            }}
          >
            <svg viewBox="0 0 24 24" className="size-full fill-current">
              <path d="M19.5 3.5C13 3.5 7 7.5 5.5 14c-.6 2.5-.2 4.4.5 5.5 1.1.7 3 1.1 5.5.5C18 18.5 22 12.5 22 6l-2.5-2.5ZM8.5 16.5c2.2-2.2 5-4.7 8.5-7-2.8 3.2-5.3 5.8-7.5 8l-1-1Z" />
            </svg>
          </span>
        </span>
      ))}
    </div>
  )
}

function AuroraLayer({ intensity, speedMult, opMult }) {
  const baseOpacity = Math.min(0.65, 0.34 * opMult).toFixed(2)
  const secondaryOpacity = Math.min(0.55, 0.26 * opMult).toFixed(2)
  return (
    <div className="sakura-layer motion-reduce:hidden pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div
        className="animate-aurora absolute -top-24 -left-1/4 h-72 w-[150%] rounded-full bg-gradient-to-r from-emerald-400/50 via-cyan-400/50 to-violet-500/50 blur-3xl dark:from-emerald-400/40 dark:via-teal-400/40 dark:to-indigo-500/40"
        style={{
          '--aurora-duration': `${(16 * speedMult).toFixed(2)}s`,
          '--aurora-opacity': baseOpacity,
        }}
      />
      {intensity !== 'low' && (
        <div
          className="animate-aurora absolute top-1/4 -right-1/4 hidden h-64 w-[140%] rounded-full bg-gradient-to-r from-sky-400/40 via-purple-400/40 to-pink-400/40 blur-3xl md:block dark:from-cyan-400/30 dark:via-violet-500/30 dark:to-fuchsia-500/30"
          style={{
            '--aurora-duration': `${(21 * speedMult).toFixed(2)}s`,
            '--aurora-opacity': secondaryOpacity,
            animationDelay: '-6s',
          }}
        />
      )}
    </div>
  )
}

function BackgroundEffects() {
  const { animation, intensity, speed } = useBackground()
  const speedMult = speed === 'slow' ? 1.65 : 1
  const opMult = OPACITY_MULT[intensity] ?? 1

  if (animation === 'none') return null
  if (animation === 'sakura') return <SakuraBackground />
  if (animation === 'fireflies') return <FirefliesLayer intensity={intensity} speedMult={speedMult} opMult={opMult} />
  if (animation === 'starry') return <StarryNightLayer intensity={intensity} speedMult={speedMult} opMult={opMult} />
  if (animation === 'snow') return <SnowfallLayer intensity={intensity} speedMult={speedMult} opMult={opMult} />
  if (animation === 'rain') return <RainLayer intensity={intensity} speedMult={speedMult} opMult={opMult} />
  if (animation === 'bubbles') return <BubblesLayer intensity={intensity} speedMult={speedMult} opMult={opMult} />
  if (animation === 'leaves') return <AutumnLeavesLayer intensity={intensity} speedMult={speedMult} opMult={opMult} />
  if (animation === 'aurora') return <AuroraLayer intensity={intensity} speedMult={speedMult} opMult={opMult} />
  return null
}

export default memo(BackgroundEffects)
