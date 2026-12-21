-- Sheshat Creative cloud foundation: auth profiles, projects, documents, assets,
-- share snapshots, row-level security, and storage access policies.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id text primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Untitled design',
  type text not null default 'presentation',
  width integer not null check (width > 0),
  height integer not null check (height > 0),
  starred boolean not null default false,
  preview_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index if not exists projects_owner_updated_idx
  on public.projects (owner_id, updated_at desc)
  where deleted_at is null;

create table if not exists public.project_documents (
  project_id text primary key references public.projects(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  document jsonb not null check (jsonb_typeof(document) = 'object'),
  revision bigint not null default 1 check (revision > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists project_documents_owner_idx
  on public.project_documents (owner_id);

create table if not exists public.assets (
  id uuid primary key default gen_random_uuid(),
  project_id text not null references public.projects(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  bucket_id text not null default 'sheshat-assets',
  storage_path text not null unique,
  mime_type text not null,
  byte_size bigint not null default 0 check (byte_size >= 0),
  sha256 text,
  kind text not null default 'upload',
  width integer,
  height integer,
  created_at timestamptz not null default now()
);

create index if not exists assets_project_idx on public.assets (project_id);
create index if not exists assets_owner_idx on public.assets (owner_id);
create index if not exists assets_sha256_idx on public.assets (owner_id, sha256) where sha256 is not null;

create table if not exists public.ai_usage (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null,
  created_at timestamptz not null default now()
);

create index if not exists ai_usage_user_created_idx
  on public.ai_usage (user_id, endpoint, created_at desc);

create table if not exists public.project_shares (
  id uuid primary key default gen_random_uuid(),
  project_id text not null references public.projects(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  token_hash text not null unique,
  public_path text not null,
  page_count integer not null check (page_count > 0),
  created_at timestamptz not null default now(),
  expires_at timestamptz,
  revoked_at timestamptz,
  last_accessed_at timestamptz
);

create index if not exists project_shares_project_idx on public.project_shares (project_id);
create index if not exists project_shares_owner_idx on public.project_shares (owner_id);

create schema if not exists sheshat_private;

create or replace function sheshat_private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function sheshat_private.set_updated_at();

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function sheshat_private.set_updated_at();

drop trigger if exists project_documents_set_updated_at on public.project_documents;
create trigger project_documents_set_updated_at
  before update on public.project_documents
  for each row execute function sheshat_private.set_updated_at();

create or replace function sheshat_private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function sheshat_private.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function sheshat_private.handle_new_user();

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.project_documents enable row level security;
alter table public.assets enable row level security;
alter table public.project_shares enable row level security;
alter table public.ai_usage enable row level security;

drop policy if exists profiles_owner_all on public.profiles;
create policy profiles_owner_all on public.profiles
  for all to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists projects_owner_all on public.projects;
create policy projects_owner_all on public.projects
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

drop policy if exists project_documents_owner_all on public.project_documents;
create policy project_documents_owner_all on public.project_documents
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

drop policy if exists assets_owner_all on public.assets;
create policy assets_owner_all on public.assets
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

drop policy if exists project_shares_owner_all on public.project_shares;
create policy project_shares_owner_all on public.project_shares
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

drop policy if exists ai_usage_insert_own on public.ai_usage;
create policy ai_usage_insert_own on public.ai_usage
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists ai_usage_select_own on public.ai_usage;
create policy ai_usage_select_own on public.ai_usage
  for select to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.profiles from anon, authenticated;
revoke all on public.projects from anon, authenticated;
revoke all on public.project_documents from anon, authenticated;
revoke all on public.assets from anon, authenticated;
revoke all on public.project_shares from anon, authenticated;
revoke all on public.ai_usage from anon, authenticated;

grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.projects to authenticated;
grant select, insert, update, delete on public.project_documents to authenticated;
grant select, insert, update, delete on public.assets to authenticated;
grant select, insert, update, delete on public.project_shares to authenticated;
grant select, insert on public.ai_usage to authenticated;
grant usage on all sequences in schema public to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('sheshat-assets', 'sheshat-assets', false, 104857600, null),
  ('sheshat-public-shares', 'sheshat-public-shares', true, 10485760, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists sheshat_assets_select_own on storage.objects;
create policy sheshat_assets_select_own on storage.objects
  for select to authenticated
  using (
    bucket_id = 'sheshat-assets'
    and (storage.foldername(name))[1] = ((select auth.uid())::text)
  );

drop policy if exists sheshat_assets_insert_own on storage.objects;
create policy sheshat_assets_insert_own on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'sheshat-assets'
    and (storage.foldername(name))[1] = ((select auth.uid())::text)
  );

drop policy if exists sheshat_assets_update_own on storage.objects;
create policy sheshat_assets_update_own on storage.objects
  for update to authenticated
  using (
    bucket_id = 'sheshat-assets'
    and (storage.foldername(name))[1] = ((select auth.uid())::text)
  )
  with check (
    bucket_id = 'sheshat-assets'
    and (storage.foldername(name))[1] = ((select auth.uid())::text)
  );

drop policy if exists sheshat_assets_delete_own on storage.objects;
create policy sheshat_assets_delete_own on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'sheshat-assets'
    and (storage.foldername(name))[1] = ((select auth.uid())::text)
  );

drop policy if exists sheshat_shares_insert_own on storage.objects;
create policy sheshat_shares_insert_own on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'sheshat-public-shares'
    and (storage.foldername(name))[1] = ((select auth.uid())::text)
  );

drop policy if exists sheshat_shares_update_own on storage.objects;
create policy sheshat_shares_update_own on storage.objects
  for update to authenticated
  using (
    bucket_id = 'sheshat-public-shares'
    and (storage.foldername(name))[1] = ((select auth.uid())::text)
  )
  with check (
    bucket_id = 'sheshat-public-shares'
    and (storage.foldername(name))[1] = ((select auth.uid())::text)
  );

drop policy if exists sheshat_shares_delete_own on storage.objects;
create policy sheshat_shares_delete_own on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'sheshat-public-shares'
    and (storage.foldername(name))[1] = ((select auth.uid())::text)
  );

create or replace function sheshat_private.get_shared_project(p_token text)
returns jsonb
language sql
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', p.id,
    'title', p.title,
    'type', p.type,
    'width', p.width,
    'height', p.height,
    'pageCount', s.page_count,
    'pages', (
      select jsonb_agg(
        jsonb_build_object(
          'index', page_number - 1,
          'path', s.public_path || '/page-' || page_number || '.png'
        )
        order by page_number
      )
      from generate_series(1, s.page_count) as page_number
    ),
    'createdAt', s.created_at
  )
  from public.project_shares s
  join public.projects p on p.id = s.project_id
  where p_token is not null
    and char_length(p_token) between 20 and 200
    and s.token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex')
    and s.revoked_at is null
    and (s.expires_at is null or s.expires_at > now())
    and p.deleted_at is null
  limit 1;
$$;

create or replace function public.get_shared_project(p_token text)
returns jsonb
language sql
security invoker
set search_path = ''
as $$
  select sheshat_private.get_shared_project(p_token);
$$;

revoke all on function sheshat_private.get_shared_project(text) from public, anon, authenticated;
grant usage on schema sheshat_private to anon, authenticated;
grant execute on function sheshat_private.get_shared_project(text) to anon, authenticated;
revoke all on function public.get_shared_project(text) from public, anon, authenticated;
grant execute on function public.get_shared_project(text) to anon, authenticated;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.projects;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.project_documents;
    exception when duplicate_object then null;
    end;
  end if;
end;
$$;
