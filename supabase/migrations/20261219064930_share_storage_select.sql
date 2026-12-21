-- Storage upserts need SELECT in addition to INSERT and UPDATE, including for
-- owner-scoped objects in the public rendered-share bucket.

drop policy if exists sheshat_shares_select_own on storage.objects;
create policy sheshat_shares_select_own on storage.objects
  for select to authenticated
  using (
    bucket_id = 'sheshat-public-shares'
    and (storage.foldername(name))[1] = ((select auth.uid())::text)
  );
