create table if not exists public.deputy_application_forms (
  id uuid primary key default gen_random_uuid(),
  token_hash text unique,
  status text not null default 'active' check (status in ('active','used','closed')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  used_at timestamptz,
  closed_at timestamptz
);
create unique index if not exists deputy_application_one_active_form on public.deputy_application_forms ((status)) where status = 'active';
create table if not exists public.deputy_applications (
  id uuid primary key default gen_random_uuid(),
  form_id uuid not null unique references public.deputy_application_forms(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 2 and 40),
  discord_username text not null check (char_length(discord_username) between 2 and 60),
  motivation text not null check (char_length(motivation) between 20 and 2000),
  experience text not null default '' check (char_length(experience) <= 2000),
  availability text not null check (char_length(availability) between 10 and 500),
  scenario text not null check (char_length(scenario) between 20 and 1500),
  improvements text not null check (char_length(improvements) between 10 and 1500),
  commitment boolean not null,
  submitted_at timestamptz not null default now()
);
alter table public.deputy_application_forms enable row level security;
alter table public.deputy_applications enable row level security;
revoke all on public.deputy_application_forms from anon, authenticated;
revoke all on public.deputy_applications from anon, authenticated;
grant all on public.deputy_application_forms to service_role;
grant all on public.deputy_applications to service_role;
create or replace function public.submit_deputy_application(p_token_hash text, p_payload jsonb)
returns uuid language plpgsql security definer set search_path = public, pg_temp as $$
declare v_form_id uuid; v_application_id uuid;
begin
  update public.deputy_application_forms set status='used',used_at=now(),token_hash=null
  where token_hash=p_token_hash and status='active' returning id into v_form_id;
  if v_form_id is null then raise exception 'INVALID_OR_USED_LINK'; end if;
  insert into public.deputy_applications(form_id,nickname,discord_username,motivation,experience,availability,scenario,improvements,commitment)
  values(v_form_id,p_payload->>'nickname',p_payload->>'discord_username',p_payload->>'motivation',coalesce(p_payload->>'experience',''),p_payload->>'availability',p_payload->>'scenario',p_payload->>'improvements',(p_payload->>'commitment')::boolean)
  returning id into v_application_id;
  return v_application_id;
end;
$$;
revoke all on function public.submit_deputy_application(text,jsonb) from public,anon,authenticated;
grant execute on function public.submit_deputy_application(text,jsonb) to service_role;
