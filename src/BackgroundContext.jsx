import { createContext, useContext, useEffect, useState } from 'react'

export const ANIMATIONS = [
  { id: 'none', label: 'None' },
  { id: 'sakura', label: 'Sakura' },
  { id: 'fireflies', label: 'Fireflies' },
  { id: 'starry', label: 'Starry night' },
  { id: 'snow', label: 'Snowfall' },
  { id: 'rain', label: 'Rain' },
  { id: 'bubbles', label: 'Bubbles' },
  { id: 'leaves', label: 'Autumn leaves' },
  { id: 'aurora', label: 'Aurora' },
]

export const BG_COLORS = [
  {
    id: 'navy',
    label: 'Midnight navy',
    swatch: 'from-blue-600 to-indigo-900',
    bgClass: 'from-slate-100 via-blue-50 to-indigo-100 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950',
  },
  {
    id: 'violet',
    label: 'Deep violet',
    swatch: 'from-purple-500 to-violet-900',
    bgClass: 'from-violet-50 via-purple-50 to-fuchsia-100 dark:from-slate-950 dark:via-purple-950 dark:to-violet-950',
  },
  {
    id: 'forest',
    label: 'Forest',
    swatch: 'from-emerald-500 to-teal-900',
    bgClass: 'from-emerald-50 via-teal-50 to-green-100 dark:from-slate-950 dark:via-emerald-950 dark:to-teal-950',
  },
  {
    id: 'rose',
    label: 'Rose dusk',
    swatch: 'from-rose-500 to-purple-900',
    bgClass: 'from-rose-50 via-pink-50 to-amber-50 dark:from-slate-950 dark:via-rose-950 dark:to-purple-950',
  },
  {
    id: 'ocean',
    label: 'Ocean teal',
    swatch: 'from-cyan-500 to-teal-700',
    bgClass: 'from-cyan-50 via-teal-50 to-sky-100 dark:from-slate-950 dark:via-cyan-950 dark:to-teal-950',
  },
  {
    id: 'sunset',
    label: 'Sunset orange',
    swatch: 'from-amber-500 to-rose-600',
    bgClass: 'from-amber-50 via-orange-50 to-rose-100 dark:from-slate-950 dark:via-orange-950 dark:to-rose-950',
  },
  {
    id: 'charcoal',
    label: 'Charcoal',
    swatch: 'from-zinc-500 to-zinc-900',
    bgClass: 'from-zinc-100 via-slate-100 to-stone-200 dark:from-zinc-950 dark:via-neutral-900 dark:to-stone-950',
  },
]

export const INTENSITIES = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' },
]

export const SPEEDS = [
  { id: 'slow', label: 'Slow' },
  { id: 'normal', label: 'Normal' },
]

const BackgroundContext = createContext(null)

function getPrefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function readStored(key, list, fallback) {
  try {
    const saved = localStorage.getItem(key)
    if (saved && list.some((item) => item.id === saved)) return saved
  } catch {
    // Ignore storage errors
  }
  return fallback
}

function saveStored(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Ignore storage errors
  }
}

export function BackgroundProvider({ children }) {
  const [reducedMotion, setReducedMotion] = useState(getPrefersReducedMotion)
  const [animation, setAnimationState] = useState(() =>
    getPrefersReducedMotion() ? 'none' : readStored('bg-animation', ANIMATIONS, 'sakura'),
  )
  const [color, setColorState] = useState(() => readStored('bg-color', BG_COLORS, 'navy'))
  const [intensity, setIntensityState] = useState(() => readStored('bg-intensity', INTENSITIES, 'medium'))
  const [speed, setSpeedState] = useState(() => readStored('bg-speed', SPEEDS, 'normal'))

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    function handleChange(e) {
      setReducedMotion(e.matches)
      if (e.matches) setAnimationState('none')
    }
    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [])

  function setAnimation(next) {
    if (reducedMotion) {
      setAnimationState('none')
      return
    }
    setAnimationState(next)
    saveStored('bg-animation', next)
  }

  function setColor(next) {
    setColorState(next)
    saveStored('bg-color', next)
  }

  function setIntensity(next) {
    setIntensityState(next)
    saveStored('bg-intensity', next)
  }

  function setSpeed(next) {
    setSpeedState(next)
    saveStored('bg-speed', next)
  }

  function surpriseMe() {
    const randomColor = BG_COLORS[Math.floor(Math.random() * BG_COLORS.length)].id
    setColor(randomColor)
    if (!reducedMotion) {
      const activePool = ANIMATIONS.filter((a) => a.id !== 'none')
      const randomAnim = activePool[Math.floor(Math.random() * activePool.length)].id
      setAnimation(randomAnim)
    }
  }

  function resetBackground() {
    setColor('navy')
    setIntensity('medium')
    setSpeed('normal')
    setAnimation(reducedMotion ? 'none' : 'sakura')
  }

  const activeAnimation = reducedMotion ? 'none' : animation
  const activeColor = BG_COLORS.find((c) => c.id === color) ?? BG_COLORS[0]

  return (
    <BackgroundContext.Provider
      value={{
        animation: activeAnimation,
        setAnimation,
        color: activeColor.id,
        colorBgClass: activeColor.bgClass,
        setColor,
        intensity,
        setIntensity,
        speed,
        setSpeed,
        surpriseMe,
        resetBackground,
        reducedMotion,
      }}
    >
      {children}
    </BackgroundContext.Provider>
  )
}

export function useBackground() {
  return useContext(BackgroundContext)
}
