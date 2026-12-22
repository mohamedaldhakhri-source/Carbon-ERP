-- Two-step sign-in (Mohamed 2026-12-22): every account uses an authenticator-app code
-- after the password. "Remember this device" skips the code on that device for 30 days.
create table if not exists public.mfa_devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create table if not exists public.mfa_trusted_sessions (
  session_id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  expires_at timestamptz not null
);
alter table public.mfa_devices enable row level security;
alter table public.mfa_trusted_sessions enable row level security;
-- No policies: only the functions below touch these tables.

-- True when this sign-in passed the second step: a code was entered (aal2),
-- or the session started on a remembered device that has not expired.
create or replace function public.mfa_ok() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select auth.jwt()->>'aal'), '') = 'aal2'
    or exists (select 1 from public.mfa_trusted_sessions t
               where t.session_id = nullif((select auth.jwt()->>'session_id'), '')::uuid
                 and t.user_id = (select auth.uid()) and t.expires_at > now())
$$;
grant execute on function public.mfa_ok() to authenticated;

-- After a code was entered: remember this device for 30 days (the browser keeps the token).
create or replace function public.mfa_remember(p_token text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if coalesce((select auth.jwt()->>'aal'), '') <> 'aal2' then raise exception 'أدخل رمز التحقق أولاً'; end if;
  if length(coalesce(p_token, '')) < 32 then raise exception 'رمز الجهاز غير صالح'; end if;
  insert into public.mfa_devices (user_id, token_hash, expires_at)
  values ((select auth.uid()), encode(extensions.digest(p_token, 'sha256'), 'hex'), now() + interval '30 days');
end $$;
grant execute on function public.mfa_remember(text) to authenticated;

-- On a remembered device: mark this session as having passed the second step.
create or replace function public.mfa_use_device(p_token text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare d public.mfa_devices; sid uuid := nullif((select auth.jwt()->>'session_id'), '')::uuid;
begin
  if sid is null or (select auth.uid()) is null then return false; end if;
  select * into d from public.mfa_devices
   where user_id = (select auth.uid()) and token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex')
     and expires_at > now();
  if d.id is null then return false; end if;
  insert into public.mfa_trusted_sessions (session_id, user_id, expires_at) values (sid, d.user_id, d.expires_at)
  on conflict (session_id) do update set expires_at = excluded.expires_at
    where public.mfa_trusted_sessions.user_id = excluded.user_id;
  return true;
end $$;
grant execute on function public.mfa_use_device(text) to authenticated;

-- Every table: no rows for a session that has not passed the second step.
do $$
declare t record;
begin
  for t in select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
           where n.nspname = 'public' and c.relkind = 'r' and c.relrowsecurity
             and c.relname not in ('mfa_devices', 'mfa_trusted_sessions') loop
    if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = t.relname and policyname = 'two_step') then
      execute format('create policy two_step on public.%I as restrictive for all to authenticated using (public.mfa_ok()) with check (public.mfa_ok())', t.relname);
    end if;
  end loop;
end $$;
create policy two_step on storage.objects as restrictive for all to authenticated
  using (public.mfa_ok()) with check (public.mfa_ok());
