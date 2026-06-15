-- ============================================================
-- Analyst.io row level security policies
-- Run after schema.sql. Every table is locked down so users can
-- only access their own rows.
-- ============================================================

-- ------------------------------------------------------------
-- profiles: users read and update only their own profile
-- ------------------------------------------------------------
alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ------------------------------------------------------------
-- projects
-- ------------------------------------------------------------
alter table public.projects enable row level security;

drop policy if exists "projects_select_own" on public.projects;
create policy "projects_select_own"
  on public.projects for select
  using (auth.uid() = user_id);

drop policy if exists "projects_insert_own" on public.projects;
create policy "projects_insert_own"
  on public.projects for insert
  with check (auth.uid() = user_id);

drop policy if exists "projects_update_own" on public.projects;
create policy "projects_update_own"
  on public.projects for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "projects_delete_own" on public.projects;
create policy "projects_delete_own"
  on public.projects for delete
  using (auth.uid() = user_id);

-- ------------------------------------------------------------
-- folders
-- ------------------------------------------------------------
alter table public.folders enable row level security;

drop policy if exists "folders_select_own" on public.folders;
create policy "folders_select_own"
  on public.folders for select
  using (auth.uid() = user_id);

drop policy if exists "folders_insert_own" on public.folders;
create policy "folders_insert_own"
  on public.folders for insert
  with check (auth.uid() = user_id);

drop policy if exists "folders_update_own" on public.folders;
create policy "folders_update_own"
  on public.folders for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "folders_delete_own" on public.folders;
create policy "folders_delete_own"
  on public.folders for delete
  using (auth.uid() = user_id);

-- ------------------------------------------------------------
-- documents
-- ------------------------------------------------------------
alter table public.documents enable row level security;

drop policy if exists "documents_select_own" on public.documents;
create policy "documents_select_own"
  on public.documents for select
  using (auth.uid() = user_id);

drop policy if exists "documents_insert_own" on public.documents;
create policy "documents_insert_own"
  on public.documents for insert
  with check (auth.uid() = user_id);

drop policy if exists "documents_update_own" on public.documents;
create policy "documents_update_own"
  on public.documents for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "documents_delete_own" on public.documents;
create policy "documents_delete_own"
  on public.documents for delete
  using (auth.uid() = user_id);

-- ------------------------------------------------------------
-- document_versions
-- ------------------------------------------------------------
alter table public.document_versions enable row level security;

drop policy if exists "document_versions_select_own" on public.document_versions;
create policy "document_versions_select_own"
  on public.document_versions for select
  using (auth.uid() = user_id);

drop policy if exists "document_versions_insert_own" on public.document_versions;
create policy "document_versions_insert_own"
  on public.document_versions for insert
  with check (auth.uid() = user_id);

drop policy if exists "document_versions_delete_own" on public.document_versions;
create policy "document_versions_delete_own"
  on public.document_versions for delete
  using (auth.uid() = user_id);

-- ------------------------------------------------------------
-- agent_runs
-- ------------------------------------------------------------
alter table public.agent_runs enable row level security;

drop policy if exists "agent_runs_select_own" on public.agent_runs;
create policy "agent_runs_select_own"
  on public.agent_runs for select
  using (auth.uid() = user_id);

drop policy if exists "agent_runs_insert_own" on public.agent_runs;
create policy "agent_runs_insert_own"
  on public.agent_runs for insert
  with check (auth.uid() = user_id);

drop policy if exists "agent_runs_delete_own" on public.agent_runs;
create policy "agent_runs_delete_own"
  on public.agent_runs for delete
  using (auth.uid() = user_id);

-- ------------------------------------------------------------
-- exports
-- ------------------------------------------------------------
alter table public.exports enable row level security;

drop policy if exists "exports_select_own" on public.exports;
create policy "exports_select_own"
  on public.exports for select
  using (auth.uid() = user_id);

drop policy if exists "exports_insert_own" on public.exports;
create policy "exports_insert_own"
  on public.exports for insert
  with check (auth.uid() = user_id);

drop policy if exists "exports_delete_own" on public.exports;
create policy "exports_delete_own"
  on public.exports for delete
  using (auth.uid() = user_id);

-- ------------------------------------------------------------
-- notifications
-- ------------------------------------------------------------
alter table public.notifications enable row level security;

drop policy if exists "notifications_select_own" on public.notifications;
create policy "notifications_select_own"
  on public.notifications for select
  using (auth.uid() = user_id);

drop policy if exists "notifications_insert_own" on public.notifications;
create policy "notifications_insert_own"
  on public.notifications for insert
  with check (auth.uid() = user_id);

drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own"
  on public.notifications for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "notifications_delete_own" on public.notifications;
create policy "notifications_delete_own"
  on public.notifications for delete
  using (auth.uid() = user_id);

-- ------------------------------------------------------------
-- templates: users see global templates (user_id is null) and
-- their own; they can only modify their own.
-- ------------------------------------------------------------
alter table public.templates enable row level security;

drop policy if exists "templates_select_own_or_global" on public.templates;
create policy "templates_select_own_or_global"
  on public.templates for select
  using (user_id is null or auth.uid() = user_id);

drop policy if exists "templates_insert_own" on public.templates;
create policy "templates_insert_own"
  on public.templates for insert
  with check (auth.uid() = user_id);

drop policy if exists "templates_update_own" on public.templates;
create policy "templates_update_own"
  on public.templates for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "templates_delete_own" on public.templates;
create policy "templates_delete_own"
  on public.templates for delete
  using (auth.uid() = user_id);
