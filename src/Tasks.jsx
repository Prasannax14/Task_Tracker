import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  Circle,
  ClipboardList,
  Clock,
  Layers,
  ListTodo,
  Loader2,
  LogOut,
  PartyPopper,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react'
import { supabase } from './supabase'
import PaletteMenu from './PaletteMenu.jsx'
import ThemeToggle from './ThemeToggle.jsx'

const NEXT = { todo: 'doing', doing: 'done', done: 'todo' }
const LABEL = { all: 'All', todo: 'To do', doing: 'Doing', done: 'Done' }

const STATUS_STYLE = {
  todo: {
    badge: 'bg-blue-50/90 text-blue-700 ring-blue-200 dark:bg-blue-950/70 dark:text-blue-300 dark:ring-blue-800',
    iconBtn: 'border-blue-300 bg-blue-50 text-blue-600 hover:bg-blue-100 dark:border-blue-700 dark:bg-blue-950/70 dark:text-blue-300 dark:hover:bg-blue-900/80',
    cardAccent: 'border-l-4 border-l-blue-500 dark:border-l-blue-400',
    Icon: Circle,
  },
  doing: {
    badge: 'bg-amber-50/90 text-amber-700 ring-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:ring-amber-800',
    iconBtn: 'border-amber-300 bg-amber-50 text-amber-600 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-950/70 dark:text-amber-300 dark:hover:bg-amber-900/80',
    cardAccent: 'border-l-4 border-l-amber-500 dark:border-l-amber-400',
    Icon: Clock,
  },
  done: {
    badge: 'bg-green-50/90 text-green-700 ring-green-200 dark:bg-green-950/70 dark:text-green-300 dark:ring-green-800',
    iconBtn: 'border-green-300 bg-green-50 text-green-600 hover:bg-green-100 dark:border-green-700 dark:bg-green-950/70 dark:text-green-300 dark:hover:bg-green-900/80',
    cardAccent: 'border-l-4 border-l-green-500 dark:border-l-green-400',
    Icon: CheckCircle2,
  },
}

const FILTER_ICON = {
  all: Layers,
  todo: Circle,
  doing: Clock,
  done: CheckCircle2,
}

const EMPTY_STATE = {
  all: {
    Icon: ClipboardList,
    title: 'No tasks yet',
    subtitle: 'Add your first task above to get started.',
    tone: 'bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-300',
  },
  todo: {
    Icon: Circle,
    title: 'Nothing to do',
    subtitle: 'You are all caught up on To do tasks.',
    tone: 'bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-300',
  },
  doing: {
    Icon: Clock,
    title: 'Nothing in progress',
    subtitle: 'Mark a task as Doing when you start working on it.',
    tone: 'bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-300',
  },
  done: {
    Icon: CheckCircle2,
    title: 'No completed tasks yet',
    subtitle: 'Finish a task and it will show up here.',
    tone: 'bg-green-50 text-green-600 dark:bg-green-950/70 dark:text-green-300',
  },
}

const CONFETTI = [
  { color: 'bg-amber-300', tx: '-42px', ty: '-22px', delay: '0ms' },
  { color: 'bg-emerald-300', tx: '-24px', ty: '-36px', delay: '40ms' },
  { color: 'bg-sky-300', tx: '0px', ty: '-42px', delay: '20ms' },
  { color: 'bg-pink-300', tx: '26px', ty: '-34px', delay: '60ms' },
  { color: 'bg-yellow-200', tx: '44px', ty: '-18px', delay: '30ms' },
  { color: 'bg-cyan-300', tx: '-36px', ty: '24px', delay: '50ms' },
  { color: 'bg-lime-300', tx: '38px', ty: '26px', delay: '70ms' },
  { color: 'bg-rose-300', tx: '12px', ty: '34px', delay: '10ms' },
]

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export default function Tasks() {
  const [tasks, setTasks] = useState(null)
  const [filter, setFilter] = useState('all')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [adding, setAdding] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDueDate, setEditDueDate] = useState('')
  const [poppedId, setPoppedId] = useState(null)
  const [confettiKey, setConfettiKey] = useState(0)

  const navRef = useRef(null)
  const filterRefs = useRef({})
  const prevAllDoneRef = useRef(false)
  const [pillStyle, setPillStyle] = useState(null)

  async function load() {
    const { data, error } = await supabase.from('tasks').select('*').order('created_at', { ascending: false })
    if (error) setError(error.message)
    else setTasks(data)
  }

  useEffect(() => { load() }, [])

  // Every change goes through here: run it, report errors, reload
  async function run(query) {
    setError('')
    setBusy(true)
    const { error } = await query
    if (error) setError(error.message)
    else await load()
    setBusy(false)
    return !error
  }

  async function add(e) {
    e.preventDefault()
    const form = e.target
    const { title, due_date } = Object.fromEntries(new FormData(form))
    if (!title.trim()) return
    setAdding(true)
    const ok = await run(supabase.from('tasks').insert({ title: title.trim(), due_date: due_date || null }))
    setAdding(false)
    if (ok) form.reset()
  }

  async function remove(id) {
    setDeletingId(id)
    await new Promise((r) => setTimeout(r, 190))
    await run(supabase.from('tasks').delete().eq('id', id))
    setDeletingId(null)
  }

  async function cycleStatus(task) {
    const ok = await run(supabase.from('tasks').update({ status: NEXT[task.status] }).eq('id', task.id))
    if (ok) {
      setPoppedId(task.id)
      setTimeout(() => setPoppedId((curr) => (curr === task.id ? null : curr)), 340)
    }
  }

  function startEdit(task) {
    setEditingId(task.id)
    setEditTitle(task.title)
    setEditDueDate(task.due_date ?? '')
    setError('')
  }

  async function saveEdit(e, id) {
    e.preventDefault()
    const trimmed = editTitle.trim()
    if (!trimmed) return
    const ok = await run(
      supabase
        .from('tasks')
        .update({ title: trimmed, due_date: editDueDate || null })
        .eq('id', id)
    )
    if (ok) setEditingId(null)
  }

  const counts = {
    all: tasks?.length ?? 0,
    todo: tasks ? tasks.filter((t) => t.status === 'todo').length : 0,
    doing: tasks ? tasks.filter((t) => t.status === 'doing').length : 0,
    done: tasks ? tasks.filter((t) => t.status === 'done').length : 0,
  }

  const totalCount = counts.all
  const doneCount = counts.done
  const allDone = totalCount > 0 && doneCount === totalCount
  const progressPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0
  const visible = (tasks ?? []).filter((t) => filter === 'all' || t.status === filter)
  const today = new Date().toLocaleDateString('en-CA') // YYYY-MM-DD, local time
  const formattedDate = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  })

  // Circular progress ring geometry
  const ringRadius = 24
  const ringCircumference = 2 * Math.PI * ringRadius
  const ringOffset = ringCircumference * (1 - progressPct / 100)

  useEffect(() => {
    if (allDone && !prevAllDoneRef.current) {
      setConfettiKey((k) => k + 1)
    }
    prevAllDoneRef.current = allDone
  }, [allDone])

  useLayoutEffect(() => {
    function updatePill() {
      const btn = filterRefs.current[filter]
      if (!btn) return
      setPillStyle({
        left: btn.offsetLeft,
        top: btn.offsetTop,
        width: btn.offsetWidth,
        height: btn.offsetHeight,
      })
    }
    updatePill()
    const nav = navRef.current
    if (!nav || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(updatePill)
    observer.observe(nav)
    return () => observer.disconnect()
  }, [filter, counts.all, counts.todo, counts.doing, counts.done])

  const empty = EMPTY_STATE[filter] ?? EMPTY_STATE.all
  const EmptyIcon = empty.Icon

  return (
    <>
      <header
        className="animate-fade-up relative z-20 mb-6 rounded-2xl p-5 text-white shadow-lg sm:p-6"
        style={{
          animationDelay: '0ms',
          backgroundImage: 'linear-gradient(135deg, var(--accent-from), var(--accent-via), var(--accent-to))',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-medium text-blue-100">
              {getGreeting()} · {formattedDate}
            </p>
            <div className="mt-1 flex items-center gap-2.5">
              <ListTodo className="size-7 shrink-0" aria-hidden="true" />
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Tasks</h1>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-blue-50">
              <span>{doneCount} of {totalCount} done</span>
              {allDone && (
                <span
                  role="status"
                  className="animate-celebrate relative inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-semibold text-white"
                >
                  <PartyPopper className="size-3.5" aria-hidden="true" />
                  All done!
                  {confettiKey > 0 && (
                    <span key={confettiKey} className="pointer-events-none absolute inset-0" aria-hidden="true">
                      {CONFETTI.map((c, idx) => (
                        <span
                          key={idx}
                          className={`animate-confetti absolute top-1/2 left-1/2 size-1.5 rounded-xs ${c.color}`}
                          style={{ '--tx': c.tx, '--ty': c.ty, animationDelay: c.delay }}
                        />
                      ))}
                    </span>
                  )}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div
              className="relative flex size-16 shrink-0 items-center justify-center"
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Task completion progress"
            >
              <svg className="size-16 -rotate-90" viewBox="0 0 60 60" aria-hidden="true">
                <circle
                  cx="30"
                  cy="30"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  className="text-white/25"
                />
                <circle
                  cx="30"
                  cy="30"
                  r={ringRadius}
                  fill="none"
                  stroke="var(--accent-ring)"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="transition-[stroke-dashoffset] duration-500 ease-out"
                />
              </svg>
              <span
                key={progressPct}
                className="animate-count-pop absolute text-xs font-bold text-white"
              >
                {progressPct}%
              </span>
            </div>

            <PaletteMenu />
            <ThemeToggle />

            <button
              type="button"
              onClick={() => supabase.auth.signOut()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-white/25 active:scale-95 focus-visible:outline-white"
            >
              <LogOut className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <form
        onSubmit={add}
        className="animate-fade-up flex flex-col gap-2.5 rounded-2xl border border-white/60 bg-white/70 p-3.5 shadow-sm ring-1 ring-ink/10 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/75 dark:ring-white/10 sm:flex-row sm:flex-wrap sm:items-end"
        style={{ animationDelay: '80ms' }}
      >
        <input
          name="title"
          required
          maxLength={200}
          placeholder="What needs doing?"
          aria-label="Task"
          className="min-w-0 flex-1"
        />
        <div className="flex flex-wrap items-end gap-2">
          <label className="flex min-w-36 flex-1 flex-col gap-1 sm:flex-initial">
            <span className="text-xs font-medium text-ink/70 dark:text-slate-300">
              Due date (optional)
            </span>
            <input name="due_date" type="date" aria-label="Due date (optional)" className="w-full sm:w-auto" />
          </label>
          <button
            disabled={busy || adding}
            style={{ backgroundImage: 'linear-gradient(90deg, var(--accent-from), var(--accent-to))' }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-4 py-2 font-semibold text-white shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md hover:brightness-110 active:translate-y-0 active:scale-95 disabled:opacity-50"
          >
            {adding ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="size-4" aria-hidden="true" />
            )}
            {adding ? 'Adding…' : 'Add task'}
          </button>
        </div>
      </form>

      <nav
        ref={navRef}
        className="animate-fade-up relative my-5 flex flex-wrap gap-1.5"
        style={{ animationDelay: '160ms' }}
        aria-label="Filter tasks by status"
      >
        {pillStyle && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute rounded-full shadow-xs transition-all duration-200 ease-out"
            style={{ ...pillStyle, backgroundColor: 'var(--accent-solid)' }}
          />
        )}
        {Object.entries(LABEL).map(([key, label]) => {
          const FilterIcon = FILTER_ICON[key]
          const isSelected = filter === key
          return (
            <button
              key={key}
              ref={(el) => { filterRefs.current[key] = el }}
              type="button"
              onClick={() => setFilter(key)}
              aria-pressed={isSelected}
              className={`relative z-10 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors active:scale-95 ${
                isSelected
                  ? 'text-white'
                  : 'border border-white/60 bg-white/70 text-ink/80 ring-1 ring-ink/10 backdrop-blur-sm hover:bg-white/90 dark:border-slate-700 dark:bg-slate-800/75 dark:text-slate-200 dark:ring-white/10 dark:hover:bg-slate-800'
              }`}
            >
              <FilterIcon className="size-3.5" aria-hidden="true" />
              <span>{label}</span>
              <span
                key={counts[key]}
                className={`animate-count-pop rounded-full px-1.5 py-0.5 text-xs font-semibold leading-none ${
                  isSelected ? 'bg-white/20 text-white' : 'bg-ink/8 text-ink/70 dark:bg-slate-700 dark:text-slate-200'
                }`}
              >
                {counts[key]}
              </span>
            </button>
          )
        })}
      </nav>

      <section className="animate-fade-up" style={{ animationDelay: '240ms' }}>
        {error && (
          <p role="alert" className="mb-4 flex items-center gap-2 rounded-xl bg-red-50/95 px-4 py-3 text-sm font-medium text-alert ring-1 ring-alert/20 backdrop-blur-sm dark:bg-red-950/75 dark:text-red-300 dark:ring-red-800/60">
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}
        {!tasks && !error && (
          <p role="status" className="rounded-2xl border border-white/60 bg-white/65 p-6 text-center text-ink/70 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/75 dark:text-slate-300">
            Loading tasks…
          </p>
        )}
        {tasks && !visible.length && (
          <div className="flex flex-col items-center rounded-2xl border border-white/60 bg-white/70 px-6 py-10 text-center shadow-sm ring-1 ring-ink/10 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/75 dark:ring-white/10">
            <div className={`animate-float mb-3 flex size-14 items-center justify-center rounded-2xl ${empty.tone}`}>
              <EmptyIcon className="size-7" aria-hidden="true" />
            </div>
            <p className="text-base font-semibold text-ink dark:text-slate-100">{empty.title}</p>
            <p className="mt-1 text-sm text-ink/65 dark:text-slate-400">{empty.subtitle}</p>
          </div>
        )}

        <ul className="flex flex-col gap-3">
          {visible.map((t) => {
            const isOverdue = Boolean(t.due_date && t.due_date < today && t.status !== 'done')
            const isEditing = editingId === t.id
            const isDeleting = deletingId === t.id
            const style = STATUS_STYLE[t.status] ?? STATUS_STYLE.todo
            const StatusIcon = style.Icon

            return (
              <li
                key={t.id}
                className={`flex items-start gap-3 rounded-2xl border border-white/60 bg-white/75 p-4 shadow-sm ring-1 ring-ink/10 backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:bg-white/90 hover:shadow-md dark:border-white/10 dark:bg-slate-900/75 dark:ring-white/10 dark:hover:bg-slate-900/90 ${style.cardAccent} ${
                  isDeleting ? 'animate-task-out pointer-events-none' : 'animate-task-in'
                }`}
              >
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => cycleStatus(t)}
                  aria-label={`${t.title}: ${LABEL[t.status]}. Move to ${LABEL[NEXT[t.status]]}`}
                  className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border transition active:scale-90 disabled:opacity-50 ${style.iconBtn} ${poppedId === t.id ? 'animate-status-pop' : ''}`}
                >
                  <StatusIcon className="size-4" aria-hidden="true" />
                </button>

                {isEditing ? (
                  <form
                    onSubmit={(e) => saveEdit(e, t.id)}
                    onKeyDown={(e) => { if (e.key === 'Escape') setEditingId(null) }}
                    className="flex min-w-0 flex-1 flex-wrap items-center gap-2"
                  >
                    <input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      required
                      maxLength={200}
                      autoFocus
                      aria-label="Edit task title"
                      className="min-w-40 flex-1"
                    />
                    <input
                      type="date"
                      value={editDueDate}
                      onChange={(e) => setEditDueDate(e.target.value)}
                      aria-label="Edit due date"
                    />
                    <div className="flex gap-2">
                      <button
                        disabled={busy}
                        className="inline-flex items-center gap-1 rounded-lg bg-cobalt px-3 py-1.5 text-sm font-semibold text-white transition hover:brightness-110 active:scale-95 disabled:opacity-50"
                      >
                        <Check className="size-3.5" aria-hidden="true" />
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1 rounded-lg border border-ink/25 px-3 py-1.5 text-sm transition hover:bg-white active:scale-95 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <X className="size-3.5" aria-hidden="true" />
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="min-w-0 flex-1 break-words">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`font-medium ${t.status === 'done' ? 'text-ink/50 line-through dark:text-slate-500' : 'text-ink dark:text-slate-100'}`}>
                          {t.title}
                        </span>
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${style.badge}`}>
                          {LABEL[t.status]}
                        </span>
                      </div>
                      {t.due_date && (
                        <p className={`mt-1 inline-flex items-center gap-1.5 text-sm ${isOverdue ? 'font-semibold text-alert dark:text-red-400' : 'text-ink/60 dark:text-slate-400'}`}>
                          {isOverdue ? (
                            <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
                          )}
                          {isOverdue ? `Overdue · Due ${t.due_date}` : `Due ${t.due_date}`}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => startEdit(t)}
                        aria-label={`Edit ${t.title}`}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm text-ink/70 transition hover:bg-blue-50 hover:text-blue-700 active:scale-95 disabled:opacity-50 dark:text-slate-300 dark:hover:bg-blue-950/70 dark:hover:text-blue-300"
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />
                        <span className="hidden sm:inline">Edit</span>
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => remove(t.id)}
                        aria-label={`Delete ${t.title}`}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm text-ink/60 transition hover:bg-red-50 hover:text-alert active:scale-95 disabled:opacity-50 dark:text-slate-400 dark:hover:bg-red-950/70 dark:hover:text-red-300"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                        <span className="hidden sm:inline">Delete</span>
                      </button>
                    </div>
                  </>
                )}
              </li>
            )
          })}
        </ul>
      </section>
    </>
  )
}
