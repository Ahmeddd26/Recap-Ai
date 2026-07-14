-- =========================================================
-- RecapAI — Supabase schema
-- Postgres + pgvector, full Row-Level Security, realtime
-- Run this in the Supabase SQL editor (or via migrations)
-- =========================================================

create extension if not exists "uuid-ossp";
create extension if not exists vector;

-- =========================================================
-- TABLES
-- =========================================================

create table if not exists teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid references auth.users not null,
  created_at timestamptz default now()
);

create table if not exists team_members (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references teams(id) on delete cascade not null,
  user_id uuid references auth.users not null,
  role text default 'member' check (role in ('owner', 'admin', 'member')),
  created_at timestamptz default now(),
  unique (team_id, user_id)
);

create table if not exists meetings (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references teams(id) on delete cascade not null,
  title text not null,
  raw_transcript text,
  audio_url text,
  summary text,
  key_points jsonb default '[]'::jsonb,
  decisions jsonb default '[]'::jsonb,
  status text default 'processing' check (status in ('processing', 'completed', 'failed')),
  error_message text,
  duration_seconds int,
  created_by uuid references auth.users not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists action_items (
  id uuid primary key default gen_random_uuid(),
  meeting_id uuid references meetings(id) on delete cascade not null,
  description text not null,
  assignee text,
  due_date date,
  is_completed boolean default false,
  created_at timestamptz default now()
);

create table if not exists meeting_embeddings (
  id uuid primary key default gen_random_uuid(),
  meeting_id uuid references meetings(id) on delete cascade not null,
  chunk_text text not null,
  chunk_index int not null default 0,
  embedding vector(1536),
  created_at timestamptz default now()
);

create table if not exists integrations (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references teams(id) on delete cascade not null,
  provider text not null check (provider in ('slack', 'notion', 'trello')),
  access_token text not null,
  workspace_id text,
  workspace_name text,
  metadata jsonb default '{}'::jsonb,
  connected_by uuid references auth.users not null,
  created_at timestamptz default now(),
  unique (team_id, provider)
);

-- =========================================================
-- INDEXES
-- =========================================================

create index if not exists idx_team_members_team_id on team_members(team_id);
create index if not exists idx_team_members_user_id on team_members(user_id);
create index if not exists idx_meetings_team_id on meetings(team_id);
create index if not exists idx_meetings_status on meetings(status);
create index if not exists idx_action_items_meeting_id on action_items(meeting_id);
create index if not exists idx_meeting_embeddings_meeting_id on meeting_embeddings(meeting_id);

-- ivfflat index for fast approximate cosine similarity search.
-- Requires ANALYZE after bulk inserts for good query plans.
create index if not exists idx_meeting_embeddings_vector
  on meeting_embeddings using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);

-- =========================================================
-- updated_at trigger for meetings
-- =========================================================

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_meetings_updated_at on meetings;
create trigger trg_meetings_updated_at
  before update on meetings
  for each row execute function set_updated_at();

-- =========================================================
-- Helper: is the current user a member of a given team?
-- SECURITY DEFINER so it can be used inside RLS policies
-- without recursive RLS evaluation issues.
-- =========================================================

create or replace function is_team_member(check_team_id uuid)
returns boolean as $$
  select exists (
    select 1 from team_members
    where team_id = check_team_id
      and user_id = auth.uid()
  );
$$ language sql security definer stable;

create or replace function is_team_admin(check_team_id uuid)
returns boolean as $$
  select exists (
    select 1 from team_members
    where team_id = check_team_id
      and user_id = auth.uid()
      and role in ('owner', 'admin')
  );
$$ language sql security definer stable;

-- =========================================================
-- ROW LEVEL SECURITY
-- =========================================================

alter table teams enable row level security;
alter table team_members enable row level security;
alter table meetings enable row level security;
alter table action_items enable row level security;
alter table meeting_embeddings enable row level security;
alter table integrations enable row level security;

-- ---- teams ----

create policy "Members can view their teams"
  on teams for select
  using (is_team_member(id));

create policy "Authenticated users can create a team"
  on teams for insert
  with check (owner_id = auth.uid());

create policy "Owners/admins can update their team"
  on teams for update
  using (is_team_admin(id));

create policy "Owners can delete their team"
  on teams for delete
  using (owner_id = auth.uid());

-- ---- team_members ----

create policy "Members can view teammates"
  on team_members for select
  using (is_team_member(team_id));

create policy "Admins can add members"
  on team_members for insert
  with check (is_team_admin(team_id) or not exists (
    select 1 from team_members tm where tm.team_id = team_members.team_id
  ));

create policy "Admins can update member roles"
  on team_members for update
  using (is_team_admin(team_id));

create policy "Admins can remove members"
  on team_members for delete
  using (is_team_admin(team_id));

-- ---- meetings ----

create policy "Members can view team meetings"
  on meetings for select
  using (is_team_member(team_id));

create policy "Members can create meetings"
  on meetings for insert
  with check (is_team_member(team_id) and created_by = auth.uid());

create policy "Members can update team meetings"
  on meetings for update
  using (is_team_member(team_id));

create policy "Admins can delete meetings"
  on meetings for delete
  using (is_team_admin(team_id));

-- ---- action_items ----

create policy "Members can view action items"
  on action_items for select
  using (is_team_member((select team_id from meetings where meetings.id = meeting_id)));

create policy "Members can create action items"
  on action_items for insert
  with check (is_team_member((select team_id from meetings where meetings.id = meeting_id)));

create policy "Members can update action items"
  on action_items for update
  using (is_team_member((select team_id from meetings where meetings.id = meeting_id)));

create policy "Members can delete action items"
  on action_items for delete
  using (is_team_member((select team_id from meetings where meetings.id = meeting_id)));

-- ---- meeting_embeddings ----
-- Not exposed directly to clients (backend-only via service role),
-- but RLS is enabled defense-in-depth in case of anon/authenticated access.

create policy "Members can view embeddings for their meetings"
  on meeting_embeddings for select
  using (is_team_member((select team_id from meetings where meetings.id = meeting_id)));

create policy "Service role manages embeddings"
  on meeting_embeddings for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

-- ---- integrations ----

create policy "Members can view team integrations"
  on integrations for select
  using (is_team_member(team_id));

create policy "Admins can manage integrations"
  on integrations for insert
  with check (is_team_admin(team_id));

create policy "Admins can update integrations"
  on integrations for update
  using (is_team_admin(team_id));

create policy "Admins can remove integrations"
  on integrations for delete
  using (is_team_admin(team_id));

-- =========================================================
-- Auto-add team creator as owner member
-- =========================================================

create or replace function handle_new_team()
returns trigger as $$
begin
  insert into team_members (team_id, user_id, role)
  values (new.id, new.owner_id, 'owner');
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists trg_new_team on teams;
create trigger trg_new_team
  after insert on teams
  for each row execute function handle_new_team();

-- =========================================================
-- Semantic search RPC
-- Called from the FastAPI backend with the service role key.
-- Returns the most similar chunks across a team's meetings.
-- =========================================================

create or replace function match_meeting_chunks(
  query_embedding vector(1536),
  match_team_id uuid,
  match_count int default 8,
  match_threshold float default 0.75
)
returns table (
  meeting_id uuid,
  meeting_title text,
  chunk_text text,
  similarity float,
  created_at timestamptz
)
language sql stable
as $$
  select
    m.id as meeting_id,
    m.title as meeting_title,
    e.chunk_text,
    1 - (e.embedding <=> query_embedding) as similarity,
    m.created_at
  from meeting_embeddings e
  join meetings m on m.id = e.meeting_id
  where m.team_id = match_team_id
    and 1 - (e.embedding <=> query_embedding) > match_threshold
  order by e.embedding <=> query_embedding
  limit match_count;
$$;

-- =========================================================
-- Realtime: allow the dashboard to subscribe to status changes
-- =========================================================

alter publication supabase_realtime add table meetings;

-- =========================================================
-- Storage bucket for uploaded audio/video files
-- (run once; safe to ignore error if bucket already exists)
-- =========================================================

insert into storage.buckets (id, name, public)
values ('meeting-audio', 'meeting-audio', false)
on conflict (id) do nothing;

create policy "Members can upload audio to their team folder"
  on storage.objects for insert
  with check (
    bucket_id = 'meeting-audio'
    and is_team_member((storage.foldername(name))[1]::uuid)
  );

create policy "Members can read their team's audio"
  on storage.objects for select
  using (
    bucket_id = 'meeting-audio'
    and is_team_member((storage.foldername(name))[1]::uuid)
  );
