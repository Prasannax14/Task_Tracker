import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  Ban,
  Check,
  CircleDot,
  CloudRain,
  Flower2,
  Leaf,
  MoonStar,
  Palette,
  RotateCcw,
  Shuffle,
  Snowflake,
  Sparkles,
  Waves,
  X,
} from 'lucide-react'
import { ANIMATIONS, BG_COLORS, INTENSITIES, SPEEDS, useBackground } from './BackgroundContext.jsx'

const ANIMATION_ICONS = {
  none: Ban,
  sakura: Flower2,
  fireflies: Sparkles,
  starry: MoonStar,
  snow: Snowflake,
  rain: CloudRain,
  bubbles: CircleDot,
  leaves: Leaf,
  aurora: Waves,
}

const DROPDOWN_WIDTH = 320
const EDGE_MARGIN = 8

export default function PaletteMenu() {
  const {
    animation,
    setAnimation,
    color,
    setColor,
    intensity,
    setIntensity,
    speed,
    setSpeed,
    surpriseMe,
    resetBackground,
    reducedMotion,
  } = useBackground()
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState({ top: 64, left: EDGE_MARGIN })
  const buttonRef = useRef(null)
  const panelRef = useRef(null)

  useLayoutEffect(() => {
    if (!open) return

    function updatePosition() {
      const btn = buttonRef.current
      if (!btn) return
      const rect = btn.getBoundingClientRect()
      const maxLeft = Math.max(EDGE_MARGIN, window.innerWidth - DROPDOWN_WIDTH - EDGE_MARGIN)
      const left = Math.min(Math.max(EDGE_MARGIN, rect.right - DROPDOWN_WIDTH), maxLeft)
      const top = Math.min(rect.bottom + 8, Math.max(EDGE_MARGIN, window.innerHeight - 120))
      setPos({ top, left })
    }

    updatePosition()
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    return () => {
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [open])

  useEffect(() => {
    if (!open) return

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }

    function handlePointerDown(e) {
      const target = e.target
      if (
        panelRef.current &&
        !panelRef.current.contains(target) &&
        buttonRef.current &&
        !buttonRef.current.contains(target)
      ) {
        setOpen(false)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('touchstart', handlePointerDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('touchstart', handlePointerDown)
    }
  }, [open])

  const panel = open
    ? createPortal(
        <div className="fixed inset-0 z-50" aria-hidden={false}>
          {/* Backdrop for mobile bottom sheet (transparent on desktop) */}
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px] sm:bg-transparent sm:backdrop-blur-none"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />

          <div
            ref={panelRef}
            role="dialog"
            aria-label="Background customiser"
            style={{
              '--dropdown-top': `${pos.top}px`,
              '--dropdown-left': `${pos.left}px`,
            }}
            className="animate-fade-up fixed inset-x-0 bottom-0 z-50 max-h-[75vh] w-full overflow-y-auto rounded-t-2xl border border-ink/10 bg-white/95 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-ink shadow-2xl ring-1 ring-black/5 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/95 dark:text-slate-100 dark:ring-white/10 sm:inset-x-auto sm:top-[var(--dropdown-top)] sm:bottom-auto sm:left-[var(--dropdown-left)] sm:w-80 sm:rounded-2xl sm:pb-4"
          >
            <div className="mb-3 flex items-center justify-between border-b border-ink/10 pb-2.5 dark:border-white/10 sm:hidden">
              <span className="text-sm font-semibold">Customize background</span>
              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  buttonRef.current?.focus()
                }}
                aria-label="Close background customiser"
                className="inline-flex size-8 items-center justify-center rounded-lg text-ink/70 transition hover:bg-slate-100 active:scale-95 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold tracking-wider text-ink/60 uppercase dark:text-slate-400">
                Animation
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {ANIMATIONS.map((item) => {
                  const selected = animation === item.id
                  const disabled = reducedMotion && item.id !== 'none'
                  const Icon = ANIMATION_ICONS[item.id] ?? Sparkles
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => setAnimation(item.id)}
                      aria-pressed={selected}
                      className={`relative flex flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-center text-[11px] font-medium transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 ${
                        selected
                          ? 'border-cobalt bg-blue-50 text-cobalt ring-1 ring-cobalt dark:border-blue-400 dark:bg-blue-950/70 dark:text-blue-300 dark:ring-blue-400'
                          : 'border-ink/10 bg-slate-50/80 text-ink/80 hover:bg-slate-100 dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="size-4 shrink-0" aria-hidden="true" />
                      <span className="leading-tight">{item.label}</span>
                    </button>
                  )
                })}
              </div>
              {reducedMotion && (
                <p className="mt-1.5 text-[11px] text-ink/60 dark:text-slate-400">
                  Animations are off because reduced motion is enabled.
                </p>
              )}
            </div>

            <div className="mt-4">
              <p className="mb-2 text-xs font-semibold tracking-wider text-ink/60 uppercase dark:text-slate-400">
                Colour
              </p>
              <div className="flex flex-wrap gap-2">
                {BG_COLORS.map((c) => {
                  const selected = color === c.id
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setColor(c.id)}
                      aria-pressed={selected}
                      aria-label={c.label}
                      title={c.label}
                      className={`relative flex size-8 items-center justify-center rounded-full bg-gradient-to-br ${c.swatch} shadow-xs transition hover:scale-105 active:scale-95 ${
                        selected
                          ? 'ring-2 ring-cobalt ring-offset-2 ring-offset-white dark:ring-blue-400 dark:ring-offset-slate-900'
                          : 'ring-1 ring-black/15 dark:ring-white/20'
                      }`}
                    >
                      {selected && <Check className="size-4 text-white drop-shadow-xs" aria-hidden="true" />}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <p className="mb-1.5 text-xs font-semibold tracking-wider text-ink/60 uppercase dark:text-slate-400">
                  Intensity
                </p>
                <div className="flex rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
                  {INTENSITIES.map((opt) => {
                    const selected = intensity === opt.id
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setIntensity(opt.id)}
                        aria-pressed={selected}
                        className={`flex-1 rounded-md px-1.5 py-1 text-[11px] font-medium transition ${
                          selected
                            ? 'bg-white text-ink shadow-2xs dark:bg-slate-700 dark:text-white'
                            : 'text-ink/70 hover:text-ink dark:text-slate-300 dark:hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-semibold tracking-wider text-ink/60 uppercase dark:text-slate-400">
                  Speed
                </p>
                <div className="flex rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
                  {SPEEDS.map((opt) => {
                    const selected = speed === opt.id
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSpeed(opt.id)}
                        aria-pressed={selected}
                        className={`flex-1 rounded-md px-1.5 py-1 text-[11px] font-medium transition ${
                          selected
                            ? 'bg-white text-ink shadow-2xs dark:bg-slate-700 dark:text-white'
                            : 'text-ink/70 hover:text-ink dark:text-slate-300 dark:hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="mt-4 flex gap-2 border-t border-ink/10 pt-3 dark:border-white/10">
              <button
                type="button"
                onClick={surpriseMe}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-cobalt/10 px-3 py-1.5 text-xs font-semibold text-cobalt transition hover:bg-cobalt/15 active:scale-95 dark:bg-blue-500/15 dark:text-blue-300 dark:hover:bg-blue-500/25"
              >
                <Shuffle className="size-3.5" aria-hidden="true" />
                Surprise me
              </button>
              <button
                type="button"
                onClick={resetBackground}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-ink/15 px-3 py-1.5 text-xs font-medium text-ink/80 transition hover:bg-slate-100 active:scale-95 dark:border-white/15 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )
    : null

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Customize background"
        title="Customize background"
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/15 text-white transition hover:bg-white/25 active:scale-95 focus-visible:outline-white"
      >
        <Palette className="size-4" aria-hidden="true" />
      </button>
      {panel}
    </div>
  )
}
