import { memo } from 'react'
import SakuraBackground from './SakuraBackground.jsx'
import { useBackground } from './BackgroundContext.jsx'

const FIREFLIES = Array.from({ length: 18 }, (_, i) => {
  const dirX = i % 2 === 0 ? 1 : -1
  const dirY = i % 3 === 0 ? 1 : -1
  return {
    id: i,
    left: `${(6 + Math.random() * 88).toFixed(2)}%`,
    top: `${(8 + Math.random() * 84).toFixed(2)}%`,
    size: Math.round(4 + Math.random() * 4),
    fx: `${Math.round((12 + Math.random() * 24) * dirX)}px`,
    fy: `${Math.round((14 + Math.random() * 24) * dirY)}px`,
    floatDuration: `${(4.5 + Math.random() * 4).toFixed(2)}s`,
    glowDuration: `${(2.4 + Math.random() * 2.4).toFixed(2)}s`,
    delay: `${(-Math.random() * 6).toFixed(2)}s`,
    opacity: (0.55 + Math.random() * 0.4).toFixed(2),
  }
})

const STARS = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  left: `${(3 + Math.random() * 94).toFixed(2)}%`,
  top: `${(4 + Math.random() * 88).toFixed(2)}%`,
  size: Math.round(6 + Math.random() * 7),
  duration: `${(2.6 + Math.random() * 3.2).toFixed(2)}s`,
  delay: `${(-Math.random() * 5).toFixed(2)}s`,
  minOpacity: (0.15 + Math.random() * 0.2).toFixed(2),
  maxOpacity: (0.65 + Math.random() * 0.35).toFixed(2),
}))

const FLAKES = Array.from({ length: 22 }, (_, i) => {
  const dir = i % 2 === 0 ? 1 : -1
  return {
    id: i,
    left: `${(i * 4.5 + Math.random() * 4).toFixed(2)}%`,
    size: Math.round(4 + Math.random() * 7),
    duration: `${(10 + Math.random() * 9).toFixed(2)}s`,
    swayDuration: `${(3.2 + Math.random() * 2.4).toFixed(2)}s`,
    delay: `${(-Math.random() * 16).toFixed(2)}s`,
    sway: `${Math.round((10 + Math.random() * 16) * dir)}px`,
    opacity: (0.45 + Math.random() * 0.4).toFixed(2),
  }
})

function FirefliesLayer() {
  return (
    <div
      className="sakura-layer motion-reduce:hidden pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {FIREFLIES.map((f, idx) => (
        <span
          key={f.id}
          className={`animate-firefly-float absolute ${idx >= 9 ? 'hidden md:block' : 'block'}`}
          style={{
            left: f.left,
            top: f.top,
            '--fx': f.fx,
            '--fy': f.fy,
            '--f-duration': f.floatDuration,
            '--f-delay': f.delay,
          }}
        >
          <span
            className="animate-firefly-glow block rounded-full bg-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.75)] dark:bg-amber-300 dark:shadow-[0_0_12px_rgba(252,211,77,0.85)]"
            style={{
              width: `${f.size}px`,
              height: `${f.size}px`,
              '--g-duration': f.glowDuration,
              '--f-delay': f.delay,
              '--f-opacity': f.opacity,
            }}
          />
        </span>
      ))}
    </div>
  )
}

function StarryNightLayer() {
  return (
    <div
      className="sakura-layer motion-reduce:hidden pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {STARS.map((s, idx) => (
        <span
          key={s.id}
          className={`animate-star-twinkle absolute text-indigo-500/80 dark:text-slate-100 ${
            idx >= 12 ? 'hidden md:block' : 'block'
          }`}
          style={{
            left: s.left,
            top: s.top,
            width: `${s.size}px`,
            height: `${s.size}px`,
            '--s-duration': s.duration,
            '--s-delay': s.delay,
            '--s-min': s.minOpacity,
            '--s-max': s.maxOpacity,
          }}
        >
          <svg viewBox="0 0 24 24" className="size-full fill-current">
            <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2L12 2Z" />
          </svg>
        </span>
      ))}

      {/* Occasional shooting star */}
      <span className="animate-shooting-star absolute top-[14%] right-[12%] h-0.5 w-20 rounded-full bg-gradient-to-l from-transparent via-indigo-400 to-indigo-600 dark:via-sky-200 dark:to-white" />
    </div>
  )
}

function SnowfallLayer() {
  return (
    <div
      className="sakura-layer motion-reduce:hidden pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {FLAKES.map((f, idx) => (
        <span
          key={f.id}
          className={`animate-snow-fall absolute top-0 ${idx >= 11 ? 'hidden md:block' : 'block'}`}
          style={{
            left: f.left,
            '--snow-duration': f.duration,
            '--snow-delay': f.delay,
            '--snow-opacity': f.opacity,
          }}
        >
          <span
            className="animate-snow-sway block rounded-full bg-sky-400/70 blur-[0.5px] dark:bg-white/85"
            style={{
              width: `${f.size}px`,
              height: `${f.size}px`,
              '--snow-sway': f.sway,
              '--snow-sway-duration': f.swayDuration,
              '--snow-delay': f.delay,
            }}
          />
        </span>
      ))}
    </div>
  )
}

function BackgroundEffects() {
  const { animation } = useBackground()

  if (animation === 'none') return null
  if (animation === 'sakura') return <SakuraBackground />
  if (animation === 'fireflies') return <FirefliesLayer />
  if (animation === 'starry') return <StarryNightLayer />
  if (animation === 'snow') return <SnowfallLayer />
  return null
}

export default memo(BackgroundEffects)
