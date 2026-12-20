-- Classroom worksheet cloud persistence. Classroom and Creative share the same
-- Supabase Auth users and private asset bucket; worksheet documents remain
-- owner-only through RLS.

create table if not exists public.classroom_worksheets (
  id uuid primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  document jsonb not null check (jsonb_typeof(document) = 'object'),
  revision bigint not null default 1 check (revision > 0),
  title text not null default '',
  grade smallint check (grade between 1 and 12),
  subject text not null default '',
  topic text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists classroom_worksheets_owner_updated_idx
  on public.classroom_worksheets (owner_id, updated_at desc);

create table if not exists public.classroom_assets (
  id uuid primary key default gen_random_uuid(),
  worksheet_id uuid not null references public.classroom_worksheets(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  bucket_id text not null default 'sheshat-assets',
  storage_path text not null unique,
  mime_type text not null,
  byte_size bigint not null default 0 check (byte_size >= 0),
  sha256 text,
  kind text not null default 'source',
  created_at timestamptz not null default now()
);

create index if not exists classroom_assets_worksheet_idx
  on public.classroom_assets (worksheet_id);
create index if not exists classroom_assets_owner_idx
  on public.classroom_assets (owner_id);
create index if not exists classroom_assets_sha256_idx
  on public.classroom_assets (owner_id, sha256)
  where sha256 is not null;

drop trigger if exists classroom_worksheets_set_updated_at on public.classroom_worksheets;
create trigger classroom_worksheets_set_updated_at
  before update on public.classroom_worksheets
  for each row execute function sheshat_private.set_updated_at();

alter table public.classroom_worksheets enable row level security;
alter table public.classroom_assets enable row level security;

drop policy if exists classroom_worksheets_owner_all on public.classroom_worksheets;
create policy classroom_worksheets_owner_all on public.classroom_worksheets
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

drop policy if exists classroom_assets_owner_all on public.classroom_assets;
create policy classroom_assets_owner_all on public.classroom_assets
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

revoke all on public.classroom_worksheets from anon, authenticated;
revoke all on public.classroom_assets from anon, authenticated;
grant select, insert, update, delete on public.classroom_worksheets to authenticated;
grant select, insert, update, delete on public.classroom_assets to authenticated;

create or replace function public.upsert_classroom_worksheet(
  p_id uuid,
  p_document jsonb,
  p_title text,
  p_grade smallint,
  p_subject text,
  p_topic text
)
returns bigint
language plpgsql
security invoker
set search_path = ''
as $$
declare
  next_revision bigint;
begin
  insert into public.classroom_worksheets (
    id, owner_id, document, revision, title, grade, subject, topic
  )
  values (
    p_id, (select auth.uid()), p_document, 1,
    left(coalesce(p_title, ''), 100), p_grade,
    left(coalesce(p_subject, ''), 80), left(coalesce(p_topic, ''), 120)
  )
  on conflict (id) do update set
    document = excluded.document,
    title = excluded.title,
    grade = excluded.grade,
    subject = excluded.subject,
    topic = excluded.topic,
    revision = public.classroom_worksheets.revision + 1
  returning revision into next_revision;

  return next_revision;
end;
$$;

revoke all on function public.upsert_classroom_worksheet(uuid, jsonb, text, smallint, text, text) from public, anon, authenticated;
grant execute on function public.upsert_classroom_worksheet(uuid, jsonb, text, smallint, text, text) to authenticated;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.classroom_worksheets;
    exception when duplicate_object then null;
    end;
  end if;
end;
$$;
