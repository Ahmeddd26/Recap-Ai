-- Migration: switch meeting_embeddings.embedding from vector(1536) to vector(384)
-- WARNING: If your `meeting_embeddings` table already contains rows, this
-- migration will likely fail or produce invalid data. If you want to wipe
-- old embeddings, uncomment the TRUNCATE line below before running.

truncate table meeting_embeddings;

-- Drop the old ivfflat index (it's tied to the old dimension)
drop index if exists idx_meeting_embeddings_vector;

-- Change the column dimension
alter table meeting_embeddings
  alter column embedding type vector(384);

-- Recreate the index for the new dimension
create index idx_meeting_embeddings_vector
  on meeting_embeddings using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);

-- Update the search function's parameter type
create or replace function match_meeting_chunks(
  query_embedding vector(384),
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
