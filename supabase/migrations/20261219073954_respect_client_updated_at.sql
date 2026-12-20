-- Browser sync already carries a monotonic client-side updated_at value. Only
-- replace it when an update did not intentionally supply a fresh one; otherwise
-- self-echoes look like remote changes because database now() has microseconds.

create or replace function sheshat_private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' or new.updated_at is null or (tg_op = 'UPDATE' and new.updated_at = old.updated_at) then
    new.updated_at = now();
  end if;
  return new;
end;
$$;
