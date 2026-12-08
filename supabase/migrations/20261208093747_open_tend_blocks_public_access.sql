-- TEND BLOCKS is open to every authenticated Discord account.
-- Project ownership, Discord server-management permissions, and execution allowlists
-- remain enforced by the existing RLS policies and server-side checks.
create or replace function private.blocks_is_beta_tester()
returns boolean
language sql
stable
security definer
set search_path=public,pg_temp
as $$
  select auth.uid() is not null;
$$;

notify pgrst, 'reload schema';
