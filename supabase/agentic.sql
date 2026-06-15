-- ============================================================
-- Analyst.io agentic layer: RAG over the user's workspace.
-- Run this AFTER schema.sql and rls-policies.sql.
-- Requires the pgvector extension (available on Supabase).
-- The app works without this file; Copilot simply answers without
-- workspace grounding until embeddings exist.
-- ============================================================

create extension if not exists vector;

-- ------------------------------------------------------------
-- document_embeddings: one row per chunk of a document.
-- 1536 dims matches OpenAI text-embedding-3-small.
-- ------------------------------------------------------------
create table if not exists public.document_embeddings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  document_id uuid not null references public.documents (id) on delete cascade,
  title text not null default '',
  chunk_index integer not null default 0,
  content text not null,
  embedding vector(1536),
  created_at timestamptz not null default now()
);

create index if not exists document_embeddings_user_idx on public.document_embeddings (user_id);
create index if not exists document_embeddings_document_idx on public.document_embeddings (document_id);

-- Approximate nearest neighbour index for cosine distance.
create index if not exists document_embeddings_vector_idx
  on public.document_embeddings
  using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);

-- ------------------------------------------------------------
-- Row level security: a user only ever sees their own embeddings.
-- ------------------------------------------------------------
alter table public.document_embeddings enable row level security;

drop policy if exists "embeddings_select_own" on public.document_embeddings;
create policy "embeddings_select_own" on public.document_embeddings
  for select using (auth.uid() = user_id);

drop policy if exists "embeddings_insert_own" on public.document_embeddings;
create policy "embeddings_insert_own" on public.document_embeddings
  for insert with check (auth.uid() = user_id);

drop policy if exists "embeddings_update_own" on public.document_embeddings;
create policy "embeddings_update_own" on public.document_embeddings
  for update using (auth.uid() = user_id);

drop policy if exists "embeddings_delete_own" on public.document_embeddings;
create policy "embeddings_delete_own" on public.document_embeddings
  for delete using (auth.uid() = user_id);

-- ------------------------------------------------------------
-- Similarity search. Runs with the caller's rights so RLS applies;
-- the explicit user filter is a defensive second layer.
-- ------------------------------------------------------------
create or replace function public.match_document_chunks(
  query_embedding vector(1536),
  match_count int,
  p_user_id uuid
)
returns table (
  document_id uuid,
  title text,
  content text,
  similarity float
)
language sql
stable
as $$
  select
    e.document_id,
    e.title,
    e.content,
    1 - (e.embedding <=> query_embedding) as similarity
  from public.document_embeddings e
  where e.user_id = p_user_id
    and e.embedding is not null
  order by e.embedding <=> query_embedding
  limit match_count;
$$;
