-- Save each design document in one atomic request. PostgREST upsert cannot
-- express revision = old revision + 1, so this SECURITY INVOKER function keeps
-- RLS active while making concurrent revision increments server-side.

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
  values (p_project_id, (select auth.uid()), p_document, 1)
  on conflict (project_id) do update set
    document = excluded.document,
    revision = public.project_documents.revision + 1
  returning revision into next_revision;

  return next_revision;
end;
$$;

revoke all on function public.upsert_project_document(text, jsonb) from public, anon, authenticated;
grant execute on function public.upsert_project_document(text, jsonb) to authenticated;
