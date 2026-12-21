-- Allow Supabase Auth users and Auth0 third-party-authenticated users to use the
-- same owner-private schema. Auth0 login actions inject a stable UUID in the
-- `sheshat_user_id` ID-token claim; Supabase Auth continues to use `sub`.

create or replace function public.sheshat_owner_uuid()
returns uuid
language sql
stable
set search_path = ''
as $$
  with input as (
    select coalesce(
      nullif((select auth.jwt()) ->> 'sheshat_user_id', ''),
      nullif((select auth.jwt()) ->> 'https://seshatwebmcp.vercel.app/user_id', ''),
      nullif((select auth.jwt()) ->> 'sub', ''),
      ''
    ) as value
  )
  select case
    when input.value ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      then input.value::uuid
    else null::uuid
  end
  from input;
$$;

revoke all on function public.sheshat_owner_uuid() from public, anon;
grant execute on function public.sheshat_owner_uuid() to authenticated;

-- Third-party Auth0 identities do not exist in auth.users, so ownership remains
-- a UUID authorization key rather than a database foreign key into Supabase Auth.
alter table public.profiles drop constraint if exists profiles_id_fkey;
alter table public.projects drop constraint if exists projects_owner_id_fkey;
alter table public.project_documents drop constraint if exists project_documents_owner_id_fkey;
alter table public.assets drop constraint if exists assets_owner_id_fkey;
alter table public.ai_usage drop constraint if exists ai_usage_user_id_fkey;
alter table public.project_shares drop constraint if exists project_shares_owner_id_fkey;
alter table public.classroom_worksheets drop constraint if exists classroom_worksheets_owner_id_fkey;
alter table public.classroom_assets drop constraint if exists classroom_assets_owner_id_fkey;

drop policy if exists profiles_owner_all on public.profiles;
create policy profiles_owner_all on public.profiles
  for all to authenticated
  using ((select public.sheshat_owner_uuid()) = id)
  with check ((select public.sheshat_owner_uuid()) = id);

drop policy if exists projects_owner_all on public.projects;
create policy projects_owner_all on public.projects
  for all to authenticated
  using ((select public.sheshat_owner_uuid()) = owner_id)
  with check ((select public.sheshat_owner_uuid()) = owner_id);

drop policy if exists project_documents_owner_all on public.project_documents;
create policy project_documents_owner_all on public.project_documents
  for all to authenticated
  using ((select public.sheshat_owner_uuid()) = owner_id)
  with check ((select public.sheshat_owner_uuid()) = owner_id);

drop policy if exists assets_owner_all on public.assets;
create policy assets_owner_all on public.assets
  for all to authenticated
  using ((select public.sheshat_owner_uuid()) = owner_id)
  with check ((select public.sheshat_owner_uuid()) = owner_id);

drop policy if exists project_shares_owner_all on public.project_shares;
create policy project_shares_owner_all on public.project_shares
  for all to authenticated
  using ((select public.sheshat_owner_uuid()) = owner_id)
  with check ((select public.sheshat_owner_uuid()) = owner_id);

drop policy if exists ai_usage_insert_own on public.ai_usage;
create policy ai_usage_insert_own on public.ai_usage
  for insert to authenticated
  with check ((select public.sheshat_owner_uuid()) = user_id);

drop policy if exists ai_usage_select_own on public.ai_usage;
create policy ai_usage_select_own on public.ai_usage
  for select to authenticated
  using ((select public.sheshat_owner_uuid()) = user_id);

drop policy if exists classroom_worksheets_owner_all on public.classroom_worksheets;
create policy classroom_worksheets_owner_all on public.classroom_worksheets
  for all to authenticated
  using ((select public.sheshat_owner_uuid()) = owner_id)
  with check ((select public.sheshat_owner_uuid()) = owner_id);

drop policy if exists classroom_assets_owner_all on public.classroom_assets;
create policy classroom_assets_owner_all on public.classroom_assets
  for all to authenticated
  using ((select public.sheshat_owner_uuid()) = owner_id)
  with check ((select public.sheshat_owner_uuid()) = owner_id);

create or replace function public.upsert_project_document(p_project_id text, p_document jsonb)
returns bigint
language plpgsql
security invoker
set search_path = ''
as $$
declare
  next_revision bigint;
begin
  insert into public.project_documents (project_id, owner_id, document, revision)
  values (p_project_id, (select public.sheshat_owner_uuid()), p_document, 1)
  on conflict (project_id) do update set
    document = excluded.document,
    revision = public.project_documents.revision + 1
  returning revision into next_revision;

  return next_revision;
end;
$$;

revoke all on function public.upsert_project_document(text, jsonb) from public, anon, authenticated;
grant execute on function public.upsert_project_document(text, jsonb) to authenticated;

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
    p_id, (select public.sheshat_owner_uuid()), p_document, 1,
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

drop policy if exists sheshat_assets_select_own on storage.objects;
create policy sheshat_assets_select_own on storage.objects
  for select to authenticated
  using (
    bucket_id = 'sheshat-assets'
    and (storage.foldername(name))[1] = ((select public.sheshat_owner_uuid())::text)
  );

drop policy if exists sheshat_assets_insert_own on storage.objects;
create policy sheshat_assets_insert_own on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'sheshat-assets'
    and (storage.foldername(name))[1] = ((select public.sheshat_owner_uuid())::text)
  );

drop policy if exists sheshat_assets_update_own on storage.objects;
create policy sheshat_assets_update_own on storage.objects
  for update to authenticated
  using (
    bucket_id = 'sheshat-assets'
    and (storage.foldername(name))[1] = ((select public.sheshat_owner_uuid())::text)
  )
  with check (
    bucket_id = 'sheshat-assets'
    and (storage.foldername(name))[1] = ((select public.sheshat_owner_uuid())::text)
  );

drop policy if exists sheshat_assets_delete_own on storage.objects;
create policy sheshat_assets_delete_own on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'sheshat-assets'
    and (storage.foldername(name))[1] = ((select public.sheshat_owner_uuid())::text)
  );

drop policy if exists sheshat_shares_select_own on storage.objects;
create policy sheshat_shares_select_own on storage.objects
  for select to authenticated
  using (
    bucket_id = 'sheshat-public-shares'
    and (storage.foldername(name))[1] = ((select public.sheshat_owner_uuid())::text)
  );

drop policy if exists sheshat_shares_insert_own on storage.objects;
create policy sheshat_shares_insert_own on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'sheshat-public-shares'
    and (storage.foldername(name))[1] = ((select public.sheshat_owner_uuid())::text)
  );

drop policy if exists sheshat_shares_update_own on storage.objects;
create policy sheshat_shares_update_own on storage.objects
  for update to authenticated
  using (
    bucket_id = 'sheshat-public-shares'
    and (storage.foldername(name))[1] = ((select public.sheshat_owner_uuid())::text)
  )
  with check (
    bucket_id = 'sheshat-public-shares'
    and (storage.foldername(name))[1] = ((select public.sheshat_owner_uuid())::text)
  );

drop policy if exists sheshat_shares_delete_own on storage.objects;
create policy sheshat_shares_delete_own on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'sheshat-public-shares'
    and (storage.foldername(name))[1] = ((select public.sheshat_owner_uuid())::text)
  );
