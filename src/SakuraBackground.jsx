import { memo } from 'react'

// Generated once at module load so typing or re-renders never restart petals
const PETALS = Array.from({ length: 20 }, (_, i) => {
  const dir = i % 2 === 0 ? 1 : -1
  return {
    id: i,
    left: `${(i * 5 + Math.random() * 4.5).toFixed(2)}%`,
    size: Math.round(10 + Math.random() * 8),
    fallDuration: `${(12 + Math.random() * 9).toFixed(2)}s`,
    swayDuration: `${(3.6 + Math.random() * 2.6).toFixed(2)}s`,
    delay: `${(-Math.random() * 18).toFixed(2)}s`,
    sway: `${Math.round((16 + Math.random() * 24) * dir)}px`,
    spin: `${Math.round((160 + Math.random() * 180) * dir)}deg`,
    opacity: (0.45 + Math.random() * 0.4).toFixed(2),
    variant: i % 2,
  }
})

function SakuraBackground() {
  return (
    <div
      className="sakura-layer motion-reduce:hidden pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Faint moon glow in top-right corner in dark mode only */}
      <div className="hidden dark:block">
        <div className="absolute -top-20 -right-20 size-80 rounded-full bg-indigo-200/20 blur-3xl" />
        <div className="absolute top-6 right-8 size-28 rounded-full bg-slate-100/10 blur-xl" />
      </div>

      {PETALS.map((p, idx) => (
        <span
          key={p.id}
          className={`animate-sakura-fall absolute top-0 ${idx >= 10 ? 'hidden md:block' : 'block'}`}
          style={{
            left: p.left,
            '--fall-duration': p.fallDuration,
            '--fall-delay': p.delay,
            '--petal-opacity': p.opacity,
          }}
        >
          <span
            className={`animate-sakura-sway block ${
              p.variant === 0
                ? 'text-rose-500 dark:text-pink-300'
                : 'text-pink-600 dark:text-purple-300'
            }`}
            style={{
              width: `${p.size}px`,
              height: `${p.size}px`,
              '--sway-duration': p.swayDuration,
              '--fall-delay': p.delay,
              '--sway': p.sway,
              '--spin': p.spin,
            }}
          >
            <svg viewBox="0 0 24 24" className="size-full fill-current">
              <path d="M12 2C9.2 5.2 6.5 9.2 6.5 13.4c0 3.3 2.3 5.9 5.5 6.6 3.2-.7 5.5-3.3 5.5-6.6C17.5 9.2 14.8 5.2 12 2Zm0 3.4c.5 1.1.8 2.2 1 3.3-.6-.4-1.4-.4-2 0 .2-1.1.5-2.2 1-3.3Z" />
            </svg>
          </span>
        </span>
      ))}
    </div>
  )
}

export default memo(SakuraBackground)
