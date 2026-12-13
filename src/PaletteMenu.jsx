import { useEffect, useRef, useState } from 'react'
import { Check, Palette } from 'lucide-react'
import { ANIMATIONS, BG_COLORS, useBackground } from './BackgroundContext.jsx'

export default function PaletteMenu() {
  const { animation, setAnimation, color, setColor, reducedMotion } = useBackground()
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)
  const buttonRef = useRef(null)

  useEffect(() => {
    if (!open) return

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }

    function handlePointerDown(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('mousedown', handlePointerDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handlePointerDown)
    }
  }, [open])

  return (
    <div ref={containerRef} className="relative">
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

      {open && (
        <div
          role="dialog"
          aria-label="Background customiser"
          className="animate-fade-up absolute right-0 z-50 mt-2 w-64 rounded-2xl border border-ink/10 bg-white/95 p-4 text-ink shadow-xl ring-1 ring-black/5 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/95 dark:text-slate-100 dark:ring-white/10"
        >
          <div>
            <p className="mb-2 text-xs font-semibold tracking-wider text-ink/60 uppercase dark:text-slate-400">
              Animation
            </p>
            <div className="flex flex-wrap gap-1.5">
              {ANIMATIONS.map((item) => {
                const selected = animation === item.id
                const disabled = reducedMotion && item.id !== 'none'
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => setAnimation(item.id)}
                    aria-pressed={selected}
                    className={`rounded-full px-2.5 py-1 text-xs font-medium transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 ${
                      selected
                        ? 'bg-cobalt text-white dark:bg-blue-600'
                        : 'bg-slate-100 text-ink/80 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {item.label}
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
            <div className="grid grid-cols-2 gap-1.5">
              {BG_COLORS.map((c) => {
                const selected = color === c.id
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setColor(c.id)}
                    aria-pressed={selected}
                    className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition active:scale-95 ${
                      selected
                        ? 'border-cobalt bg-blue-50/80 text-ink dark:border-blue-400 dark:bg-blue-950/60 dark:text-white'
                        : 'border-ink/10 bg-white/60 text-ink/80 hover:bg-slate-50 dark:border-white/10 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span
                      className={`size-3.5 shrink-0 rounded-full bg-gradient-to-br ${c.swatch} ring-1 ring-black/10`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{c.label}</span>
                    {selected && <Check className="ml-auto size-3 shrink-0 text-cobalt dark:text-blue-400" aria-hidden="true" />}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
