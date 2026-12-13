# Task tracker (React + Tailwind + Supabase)

**Live demo:** https://task-tracker-sandy-six.vercel.app

A personal task tracker built with React, Vite, Tailwind CSS v4, `lucide-react`, and Supabase (Auth + Postgres with Row-Level Security), with system-aware dark mode and a persistent theme toggle.

## Features
- Email and password sign up, sign in, and sign out
- Add, edit, and delete tasks with a title and optional due date
- Status workflow (`To do`, `Doing`, `Done`) with colour-coded cards, filter counts, and a circular progress ring
- Overdue task highlighting with warning icons
- Light and dark mode (follows system preference on first visit, saved in `localStorage`)
- Loading, empty, and error states; keyboard-accessible and mobile-friendly; respects `prefers-reduced-motion`

## 1. Supabase setup
1. Create a project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run [`supabase/schema.sql`](supabase/schema.sql) (idempotent and safe to re-run without losing data).
3. Copy your **Project URL** and **Publishable key** from **Project Settings > API Keys**.
   - Never put a `secret` or `service_role` key in any `VITE_` variable.

## 2. Run locally
Requires Node 20.19+ or 22.12+.

```bash
cp .env.example .env.local
```

Add your Supabase values to `.env.local`:

```env
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxx
```

Install dependencies and start the dev server:

```bash
npm install
npm run dev
```

Verify the production build:

```bash
npm run build
```

## 3. Deploy to Vercel
1. Push this repository to GitHub (`.env.local` is gitignored; commit only `.env.example`).
2. Import the repository at [vercel.com](https://vercel.com) (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` under **Project Settings > Environment Variables**.
4. Deploy, then in Supabase go to **Authentication > URL Configuration**:
   - Set **Site URL** to your Vercel deployment URL.
   - Add `http://localhost:5173` and your Vercel URL to **Redirect URLs**.

> **Note:** Supabase's built-in email sender is rate-limited. Configure custom SMTP in Supabase Auth before inviting real users (for local testing, you can temporarily disable **Confirm email** under **Authentication > Providers > Email**).
