# RecapAI — Backend (FastAPI)

Handles everything the Next.js frontend can't do directly against Supabase:
audio transcription (Whisper), structured extraction (Groq Llama 3.3 70B), embedding +
semantic search (pgvector), and Slack/Notion push.

## Stack

- **FastAPI** — REST API, auth via Supabase JWTs
- **Supabase** — Postgres + pgvector, Storage (audio files), Realtime (status updates)
- **OpenAI Whisper** — audio → transcript
- **Groq Llama 3.3 70B** — transcript → structured summary/action items, schema-validated
- **OpenAI `text-embedding-3-small`** — transcript chunks → vectors for semantic search

Note: Embeddings are now generated locally using `sentence-transformers/all-MiniLM-L6-v2` (no OpenAI credits required).
`OPENAI_API_KEY` is still required but only used for Whisper audio transcription.

## Setup

```bash
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # fill in your keys
```

1. In the Supabase SQL editor, run `sql/schema.sql`. This creates every
   table, enables RLS with team-scoped policies, adds the `meeting-audio`
   storage bucket, and creates the `match_meeting_chunks` RPC used for
   semantic search.
2. Get your `SUPABASE_JWT_SECRET` from Project Settings → API → JWT Settings
   — the backend uses it to verify the access token the frontend sends.
3. Run the API:

```bash
uvicorn main:app --reload --port 8000
```

## How a meeting gets processed

1. Frontend calls `POST /meetings/from-transcript` (pasted text) or
   `POST /meetings/from-audio` (multipart file upload). The meeting row is
   created immediately with `status: "processing"` and returned right away.
2. A FastAPI `BackgroundTask` runs the pipeline:
   - (audio only) Whisper transcribes the file, transcript saved to the row
   - Groq extracts `summary`, `key_points`, `decisions`, `action_items`
     via a forced function call — the response is schema-validated with
     Pydantic before anything touches the database, so malformed LLM output
     never reaches the frontend
   - The transcript is chunked and embedded, chunks stored in
     `meeting_embeddings`
   - The meeting row is updated to `status: "completed"` (or `"failed"`
     with `error_message` set)
3. The dashboard subscribes to Supabase Realtime on the `meetings` table,
   so the status badge flips from Processing → Completed live, no polling.

## Semantic search

`POST /search` embeds the natural-language query and calls the
`match_meeting_chunks` Postgres function, which does cosine similarity
search over `meeting_embeddings` scoped to the requesting team — a team can
never search another team's meetings, enforced both by the RPC's
`match_team_id` filter and by RLS as defense-in-depth.

## Auth model

Every endpoint (except the Slack OAuth callback/events webhooks) requires
`Authorization: Bearer <supabase_access_token>`. The backend verifies the
JWT against `SUPABASE_JWT_SECRET`, then checks team membership directly
against `team_members` before touching any team-scoped data — the service-
role Supabase client bypasses RLS, so these checks are load-bearing, not
just a nicety.

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| POST | `/teams` | Create a team (creator becomes owner) |
| GET | `/teams/{id}/members` | List team members |
| POST | `/teams/{id}/invite` | Invite a member by email |
| DELETE | `/teams/{id}/members/{member_id}` | Remove a member |
| GET | `/meetings?team_id=` | List a team's meetings |
| GET | `/meetings/{id}` | Meeting detail incl. transcript + action items |
| POST | `/meetings/from-transcript` | Create meeting from pasted text |
| POST | `/meetings/from-audio` | Create meeting from uploaded audio/video |
| PATCH | `/meetings/action-items/{id}` | Toggle complete / edit assignee, due date |
| DELETE | `/meetings/{id}` | Delete a meeting |
| POST | `/search` | Semantic search across a team's meetings |
| GET | `/integrations/{team_id}` | List connected integrations |
| GET | `/integrations/slack/oauth-url` | Start Slack OAuth |
| GET | `/integrations/slack/callback` | Slack OAuth callback |
| POST | `/integrations/slack/push` | Push a meeting summary to a Slack channel |
| POST | `/integrations/notion/push` | Push a meeting summary to a Notion database |
| DELETE | `/integrations/{team_id}/{provider}` | Disconnect an integration |
| POST | `/integrations/slack/events` | Slack event subscription webhook |
