-- Event trigger functions are invoked by Postgres internally and must not be
-- callable as public RPC endpoints.

revoke all on function public.rls_auto_enable() from public, anon, authenticated;
