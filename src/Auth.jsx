import { useState } from 'react'
import { ListTodo, Loader2, Lock, LogIn, Mail, UserPlus } from 'lucide-react'
import { supabase } from './supabase'
import PaletteMenu from './PaletteMenu.jsx'
import ThemeToggle from './ThemeToggle.jsx'

export default function Auth() {
  const [isNew, setIsNew] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setMessage('')
    const creds = Object.fromEntries(new FormData(e.target))
    const { data, error } = isNew
      ? await supabase.auth.signUp({ ...creds, options: { emailRedirectTo: window.location.origin } })
      : await supabase.auth.signInWithPassword(creds)
    if (error) setMessage(error.message)
    else if (!data.session) setMessage('Check your email to confirm your account.')
    setBusy(false)
  }

  return (
    <section className="animate-fade-up rounded-2xl border border-white/60 bg-white/75 shadow-lg ring-1 ring-ink/10 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/75 dark:ring-white/10">
      <div
        className="rounded-t-2xl px-6 py-6 text-white"
        style={{ backgroundImage: 'linear-gradient(135deg, var(--accent-from), var(--accent-via), var(--accent-to))' }}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ListTodo className="size-7 shrink-0" aria-hidden="true" />
            <h1 className="text-3xl font-extrabold tracking-tight">Task tracker</h1>
          </div>
          <div className="flex items-center gap-2">
            <PaletteMenu />
            <ThemeToggle />
          </div>
        </div>
        <p className="mt-1.5 text-sm text-blue-100">
          {isNew ? 'Create an account to save and track your tasks.' : 'Sign in to view and manage your tasks.'}
        </p>
      </div>

      <form onSubmit={submit} className="flex flex-col gap-3.5 p-6">
        <label className="flex flex-col gap-1.5 text-sm font-medium text-ink/80 dark:text-slate-200">
          <span className="flex items-center gap-1.5">
            <Mail className="size-4 text-ink/50 dark:text-slate-400" aria-hidden="true" />
            Email
          </span>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            aria-label="Email"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-medium text-ink/80 dark:text-slate-200">
          <span className="flex items-center gap-1.5">
            <Lock className="size-4 text-ink/50 dark:text-slate-400" aria-hidden="true" />
            Password
          </span>
          <input
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete={isNew ? 'new-password' : 'current-password'}
            placeholder="At least 6 characters"
            aria-label="Password"
          />
        </label>

        <button
          disabled={busy}
          style={{ backgroundImage: 'linear-gradient(90deg, var(--accent-from), var(--accent-to))' }}
          className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 font-semibold text-white shadow-sm transition hover:brightness-110 active:scale-[0.98] disabled:opacity-50"
        >
          {busy ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : isNew ? (
            <UserPlus className="size-4" aria-hidden="true" />
          ) : (
            <LogIn className="size-4" aria-hidden="true" />
          )}
          {busy ? 'Please wait…' : isNew ? 'Create account' : 'Sign in'}
        </button>

        <button
          type="button"
          onClick={() => { setIsNew(!isNew); setMessage('') }}
          className="self-center rounded px-2 py-1 text-sm font-medium text-cobalt underline-offset-4 transition hover:underline active:scale-95 dark:text-blue-400"
        >
          {isNew ? 'I already have an account' : 'Create a new account'}
        </button>

        {message && (
          <p role="status" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-alert dark:bg-red-950/70 dark:text-red-300">
            {message}
          </p>
        )}
      </form>
    </section>
  )
}
