create table if not exists public.group_inquiries (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null check (char_length(btrim(sender_name)) between 2 and 60),
  sender_email text not null check (char_length(btrim(sender_email)) between 5 and 254 and position('@' in sender_email) > 1),
  category text not null default 'general' check (category in ('general','service','partnership','other')),
  subject text not null check (char_length(btrim(subject)) between 2 and 120),
  message text not null check (char_length(btrim(message)) between 10 and 5000),
  status text not null default 'new' check (status in ('new','reviewing','resolved')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists group_inquiries_status_created_idx
  on public.group_inquiries(status, created_at desc);

create or replace function public.tend_touch_group_inquiry()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists group_inquiries_touch_updated_at on public.group_inquiries;
create trigger group_inquiries_touch_updated_at
before update on public.group_inquiries
for each row execute function public.tend_touch_group_inquiry();

alter table public.group_inquiries enable row level security;

drop policy if exists "group inquiries public submit" on public.group_inquiries;
create policy "group inquiries public submit"
on public.group_inquiries for insert
to anon, authenticated
with check (
  char_length(btrim(sender_name)) between 2 and 60
  and char_length(btrim(sender_email)) between 5 and 254
  and position('@' in sender_email) > 1
  and category in ('general','service','partnership','other')
  and char_length(btrim(subject)) between 2 and 120
  and char_length(btrim(message)) between 10 and 5000
  and status = 'new'
);

drop policy if exists "group inquiries support admins read" on public.group_inquiries;
create policy "group inquiries support admins read"
on public.group_inquiries for select
to authenticated
using (public.tend_is_support_admin());

drop policy if exists "group inquiries support admins update" on public.group_inquiries;
create policy "group inquiries support admins update"
on public.group_inquiries for update
to authenticated
using (public.tend_is_support_admin())
with check (public.tend_is_support_admin());

revoke all on public.group_inquiries from public, anon, authenticated;
grant usage on schema public to anon, authenticated;
grant insert on public.group_inquiries to anon, authenticated;
grant select, update on public.group_inquiries to authenticated;

do $$
begin
  alter publication supabase_realtime add table public.group_inquiries;
exception when duplicate_object then null;
when undefined_object then null;
end $$;
