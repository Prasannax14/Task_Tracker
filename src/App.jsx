import { useEffect, useState } from 'react'
import { isConfigured, supabase } from './supabase'
import Auth from './Auth.jsx'
import Tasks from './Tasks.jsx'

export default function App() {
  const [session, setSession] = useState(undefined)

  useEffect(() => {
    if (!isConfigured) return
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  return (
    <div className="animate-gradient relative min-h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-indigo-100">
      {/* Soft blurred decorative background shapes */}
      <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden" aria-hidden="true">
        <div className="animate-blob absolute -top-24 -left-20 size-80 rounded-full bg-blue-300/35 blur-3xl" />
        <div
          className="animate-blob absolute -right-24 -bottom-24 size-96 rounded-full bg-violet-300/35 blur-3xl"
          style={{ animationDelay: '-7s' }}
        />
      </div>

      <main className="relative z-10 mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        {!isConfigured ? (
          <div className="rounded-2xl border border-white/60 bg-white/75 p-6 shadow-md backdrop-blur-md">
            <h1 className="mb-3 text-3xl font-extrabold">Task tracker</h1>
            <p role="alert" className="rounded-xl border border-alert/30 bg-red-50/90 p-4 text-alert">
              Missing Supabase configuration. Copy <code>.env.example</code> to <code>.env.local</code> and add{' '}
              <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code>.
            </p>
          </div>
        ) : session === undefined ? (
          <p className="text-center text-ink/75" role="status">Loading…</p>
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
