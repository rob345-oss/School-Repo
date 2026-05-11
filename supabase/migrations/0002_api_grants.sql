-- Allow the Supabase Data API (JWT role "authenticated") to read/write tables.
-- RLS policies still restrict rows to auth.uid(); without these grants, queries fail with permission denied.

grant usage on schema public to authenticated;

grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Future migrations that create tables in public get the same grants automatically.
do $$
declare
  migration_role text := current_user;
begin
  execute format(
    'alter default privileges for role %I in schema public grant select, insert, update, delete on tables to authenticated',
    migration_role
  );
  execute format(
    'alter default privileges for role %I in schema public grant usage, select on sequences to authenticated',
    migration_role
  );
end $$;

-- Server/admin key: full DML (RLS is bypassed for this role at the API layer).
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
