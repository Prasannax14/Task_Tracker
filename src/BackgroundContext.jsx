import { createContext, useContext, useEffect, useState } from 'react'

export const ANIMATIONS = [
  { id: 'none', label: 'None' },
  { id: 'sakura', label: 'Sakura' },
  { id: 'fireflies', label: 'Fireflies' },
  { id: 'starry', label: 'Starry night' },
  { id: 'snow', label: 'Snowfall' },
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
]

const BackgroundContext = createContext(null)

function getPrefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function BackgroundProvider({ children }) {
  const [reducedMotion, setReducedMotion] = useState(getPrefersReducedMotion)
  const [animation, setAnimationState] = useState(() => {
    if (getPrefersReducedMotion()) return 'none'
    try {
      const saved = localStorage.getItem('bg-animation')
      if (saved && ANIMATIONS.some((a) => a.id === saved)) return saved
    } catch {
      // Ignore storage errors
    }
    return 'sakura'
  })

  const [color, setColorState] = useState(() => {
    try {
      const saved = localStorage.getItem('bg-color')
      if (saved && BG_COLORS.some((c) => c.id === saved)) return saved
    } catch {
      // Ignore storage errors
    }
    return 'navy'
  })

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
    try {
      localStorage.setItem('bg-animation', next)
    } catch {
      // Ignore storage errors
    }
  }

  function setColor(next) {
    setColorState(next)
    try {
      localStorage.setItem('bg-color', next)
    } catch {
      // Ignore storage errors
    }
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
