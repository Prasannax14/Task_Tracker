import { createContext, useContext, useEffect, useLayoutEffect, useState } from 'react'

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

export const MATCHED_COLOR = {
  sakura: 'rose',
  fireflies: 'forest',
  starry: 'navy',
  snow: 'ocean',
  bubbles: 'ocean',
  rain: 'charcoal',
  leaves: 'sunset',
  aurora: 'violet',
}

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

function readStoredBool(key, fallback) {
  try {
    const saved = localStorage.getItem(key)
    if (saved === 'true') return true
    if (saved === 'false') return false
  } catch {
    // Ignore storage errors
  }
  return fallback
}

function saveStored(key, value) {
  try {
    localStorage.setItem(key, String(value))
  } catch {
    // Ignore storage errors
  }
}

export function BackgroundProvider({ children }) {
  const [reducedMotion, setReducedMotion] = useState(getPrefersReducedMotion)
  const [matchColors, setMatchColorsState] = useState(() => readStoredBool('bg-match-colors', true))
  const [animation, setAnimationState] = useState(() =>
    getPrefersReducedMotion() ? 'none' : readStored('bg-animation', ANIMATIONS, 'sakura'),
  )
  const [color, setColorState] = useState(() => {
    const initialAnim = getPrefersReducedMotion() ? 'none' : readStored('bg-animation', ANIMATIONS, 'sakura')
    const initialMatch = readStoredBool('bg-match-colors', true)
    const savedColor = readStored('bg-color', BG_COLORS, null)
    if (savedColor) return savedColor
    return initialMatch && MATCHED_COLOR[initialAnim] ? MATCHED_COLOR[initialAnim] : 'navy'
  })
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

  const activeAnimation = reducedMotion ? 'none' : animation
  const activeColor = BG_COLORS.find((c) => c.id === color) ?? BG_COLORS[0]

  useLayoutEffect(() => {
    document.documentElement.dataset.bgColor = activeColor.id
  }, [activeColor.id])

  function setAnimation(next) {
    if (reducedMotion) {
      setAnimationState('none')
      return
    }
    setAnimationState(next)
    saveStored('bg-animation', next)
    if (matchColors && MATCHED_COLOR[next]) {
      const matched = MATCHED_COLOR[next]
      setColorState(matched)
      saveStored('bg-color', matched)
    }
  }

  function setColor(next) {
    setColorState(next)
    saveStored('bg-color', next)
    setMatchColorsState(false)
    saveStored('bg-match-colors', false)
  }

  function setMatchColors(next) {
    setMatchColorsState(next)
    saveStored('bg-match-colors', next)
    if (next && MATCHED_COLOR[activeAnimation]) {
      const matched = MATCHED_COLOR[activeAnimation]
      setColorState(matched)
      saveStored('bg-color', matched)
    }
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
    if (reducedMotion) {
      const randomColor = BG_COLORS[Math.floor(Math.random() * BG_COLORS.length)].id
      setColorState(randomColor)
      saveStored('bg-color', randomColor)
      return
    }

    const activePool = ANIMATIONS.filter((a) => a.id !== 'none')
    const randomAnim = activePool[Math.floor(Math.random() * activePool.length)].id
    setAnimationState(randomAnim)
    saveStored('bg-animation', randomAnim)

    const nextColor =
      matchColors && MATCHED_COLOR[randomAnim]
        ? MATCHED_COLOR[randomAnim]
        : BG_COLORS[Math.floor(Math.random() * BG_COLORS.length)].id
    setColorState(nextColor)
    saveStored('bg-color', nextColor)
  }

  function resetBackground() {
    const defaultAnim = reducedMotion ? 'none' : 'sakura'
    const defaultColor = MATCHED_COLOR[defaultAnim] ?? 'navy'
    setMatchColorsState(true)
    saveStored('bg-match-colors', true)
    setAnimationState(defaultAnim)
    saveStored('bg-animation', defaultAnim)
    setColorState(defaultColor)
    saveStored('bg-color', defaultColor)
    setIntensityState('medium')
    saveStored('bg-intensity', 'medium')
    setSpeedState('normal')
    saveStored('bg-speed', 'normal')
  }

  return (
    <BackgroundContext.Provider
      value={{
        animation: activeAnimation,
        setAnimation,
        color: activeColor.id,
        colorBgClass: activeColor.bgClass,
        setColor,
        matchColors,
        setMatchColors,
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
