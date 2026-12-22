-- Sign-in by username (Mohamed 2026-12-22): an email is optional.
-- Employees without an email get an internal auth address <username>@users.carbon.local;
-- profiles.email holds only a real email (or null).
alter table public.profiles add column if not exists username text;

-- Backfill existing accounts from the part of their email before @ (unique, lowercase).
do $$
declare r record; base text; cand text; n int;
begin
  for r in select id, email from public.profiles where username is null order by created_at loop
    base := regexp_replace(lower(split_part(coalesce(r.email, ''), '@', 1)), '[^a-z0-9._-]', '', 'g');
    if length(base) < 3 then base := 'user' || base; end if;
    base := left(base, 26); cand := base; n := 1;
    while exists (select 1 from public.profiles where username = cand) loop
      n := n + 1; cand := base || n;
    end loop;
    update public.profiles set username = cand where id = r.id;
  end loop;
end $$;

alter table public.profiles add constraint profiles_username_key unique (username);
alter table public.profiles add constraint profiles_username_fmt check (username ~ '^[a-z0-9._-]{3,30}$');

-- Login screen: turn a username into the auth address. Unknown names return an address
-- that does not exist, so the sign-in fails the same way as a wrong password.
create or replace function public.login_email(p_username text) returns text
language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select u.email from public.profiles p join auth.users u on u.id = p.id where p.username = lower(trim(p_username))),
    lower(trim(p_username)) || '@users.carbon.local')
$$;
revoke all on function public.login_email(text) from public;
grant execute on function public.login_email(text) to anon, authenticated;

create or replace function public.set_username(p_user uuid, p_username text) returns void
language plpgsql security definer set search_path = '' as $$
declare u text := lower(trim(p_username));
begin
  if public.my_role() <> 'admin' then raise exception 'إدارة المستخدمين لمدير النظام فقط'; end if;
  if u !~ '^[a-z0-9._-]{3,30}$' then raise exception 'اسم المستخدم من 3 إلى 30 حرف إنجليزي أو رقم بدون مسافات'; end if;
  if exists (select 1 from public.profiles where username = u and id <> p_user) then raise exception 'اسم المستخدم مستخدم من قبل'; end if;
  update public.profiles set username = u where id = p_user;
end $$;
grant execute on function public.set_username(uuid, text) to authenticated;
