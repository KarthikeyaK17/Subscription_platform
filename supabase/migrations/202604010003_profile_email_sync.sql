-- Add email column to profiles
alter table public.profiles add column if not exists email text;

-- Update handle_new_user to capture email
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id,
    email,
    full_name,
    selected_charity_id,
    charity_percentage
  )
  values (
    new.id,
    new.email, -- email is available on auth.users row
    new.raw_user_meta_data->>'full_name',
    nullif(new.raw_user_meta_data->>'selected_charity_id', '')::uuid,
    coalesce((new.raw_user_meta_data->>'charity_percentage')::numeric, 10)
  )
  on conflict (id) do update
  set email = excluded.email;

  return new;
end;
$$;

-- Backfill existing profiles if possible (optional, but good for demo)
update public.profiles p
set email = u.email
from auth.users u
where p.id = u.id and p.email is null;
