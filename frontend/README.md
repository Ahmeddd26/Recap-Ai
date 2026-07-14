# RecapAI — Frontend

Next.js 14 (App Router) frontend for RecapAI, written entirely in plain JavaScript/JSX — no TypeScript. Pairs with a FastAPI backend and a Supabase (Postgres + pgvector + Auth + Realtime) database.

## Stack

- **Next.js 14** (App Router, React Server Components by default; interactive pieces are client components)
- **Tailwind CSS** — custom design tokens in `tailwind.config.js` (charcoal `ink`, cream `paper`, emerald `signal` accent)
- **Supabase JS client** — Auth (email + Google OAuth), Postgres reads, Realtime subscriptions for live meeting status
- **FastAPI backend** — called directly for anything that needs processing: creating meetings, uploading audio, semantic search, toggling action items, and pushing to Notion/Slack

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in your Supabase + API values
npm run dev
```

## Project structure

```
app/
  page.js                 Landing page
  features/page.js        Feature deep-dives
  pricing/page.js         Pricing tiers, comparison table, FAQ
  login/page.js           Login
  signup/page.js          Signup
  dashboard/page.js       Authenticated meeting list + semantic search
  meetings/new/page.js    Upload or paste a new meeting
  meetings/[id]/page.js   Meeting detail: summary, action items, transcript
  settings/team/page.js   Team members, invites, integrations
components/                Reusable UI building blocks
lib/                       Supabase client, API helpers, shared data
supabase/migrations/       SQL schema (see backend repo for the source of truth)
```

## Auth

`AppShell` guards every authenticated route client-side: it checks for a Supabase session on mount and redirects to `/login` if there isn't one, and reacts to sign-out events via `onAuthStateChange`.

## Notes for wiring up to your backend

- `NEXT_PUBLIC_API_BASE_URL` should point at your FastAPI instance — it's used for meeting creation, audio upload, semantic search, action-item updates, and Notion/Slack pushes.
- The dashboard and meeting detail pages read directly from Supabase (`meetings`, `action_items`, `teams`, `team_members`) and subscribe to Postgres changes on `meetings` for live status updates, so make sure Realtime is enabled on that table and RLS policies allow the signed-in user to read their team's rows.
- The team invite form posts to `POST /teams/{id}/invite` — add that route to the FastAPI backend if it isn't there yet.
