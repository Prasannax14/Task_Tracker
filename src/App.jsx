import { useEffect, useState } from 'react'
import { isConfigured, supabase } from './supabase'
import Auth from './Auth.jsx'
import { BackgroundProvider, useBackground } from './BackgroundContext.jsx'
import BackgroundEffects from './BackgroundEffects.jsx'
import Tasks from './Tasks.jsx'

function AppShell() {
  const [session, setSession] = useState(undefined)
  const { colorBgClass } = useBackground()

  useEffect(() => {
    if (!isConfigured) return
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  return (
    <div className={`animate-gradient relative min-h-screen bg-gradient-to-br ${colorBgClass}`}>
      {/* Soft blurred decorative background shapes */}
      <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden" aria-hidden="true">
        <div className="animate-blob absolute -top-24 -left-20 size-80 rounded-full bg-blue-300/35 blur-3xl dark:bg-blue-500/15" />
        <div
          className="animate-blob absolute -right-24 -bottom-24 size-96 rounded-full bg-violet-300/35 blur-3xl dark:bg-violet-500/15"
          style={{ animationDelay: '-7s' }}
        />
      </div>

      <BackgroundEffects />

      <main className="relative z-10 mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        {!isConfigured ? (
          <div className="rounded-2xl border border-white/60 bg-white/75 p-6 shadow-md backdrop-blur-md dark:border-white/10 dark:bg-slate-900/80">
            <h1 className="mb-3 text-3xl font-extrabold">Task tracker</h1>
            <p role="alert" className="rounded-xl border border-alert/30 bg-red-50/90 p-4 text-alert dark:border-red-800/60 dark:bg-red-950/70 dark:text-red-300">
              Missing Supabase configuration. Copy <code>.env.example</code> to <code>.env.local</code> and add{' '}
              <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code>.
            </p>
          </div>
        ) : session === undefined ? (
          <p className="text-center text-ink/75 dark:text-slate-300" role="status">Loading…</p>
        ) : session ? (
          <Tasks key={session.user.id} />
        ) : (
          <div className="mx-auto max-w-md">
            <Auth />
          </div>
        )}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <BackgroundProvider>
      <AppShell />
    </BackgroundProvider>
  )
}
