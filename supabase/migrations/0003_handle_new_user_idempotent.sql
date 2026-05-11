-- Ensure profile bootstrap never blocks auth.users insert.
-- If public.profiles insert failed before, the whole auth signup could roll back.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    nullif(
      trim(
        coalesce(
          new.raw_user_meta_data->>'full_name',
          nullif(split_part(coalesce(new.email, ''), '@', 1), '')
        )
      ),
      ''
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
