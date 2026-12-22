-- Per-person permissions (Mohamed 2026-12-22): on top of the role, the admin can give one person
-- an extra permission (allow = true) or take one away (allow = false). allow = null follows the role.
create table if not exists public.user_perms (
  user_id uuid not null references public.profiles(id) on delete cascade,
  perm text not null,
  allow boolean,
  primary key (user_id, perm)
);
alter table public.user_perms enable row level security;
create policy user_perms_read on public.user_perms for select using ((select public.is_active()));
create policy two_step on public.user_perms as restrictive for all to authenticated
  using (public.mfa_ok()) with check (public.mfa_ok());

create or replace function public.can(p_perm text) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select pr.role = 'admin'
      or coalesce((select up.allow from public.user_perms up where up.user_id = pr.id and up.perm = p_perm),
                  exists (select 1 from public.role_perms rp where rp.perm = p_perm and rp.role = pr.role))
    from public.profiles pr where pr.id = (select auth.uid())), false)
$$;

-- a step is in use when a role holds it or a person was given it
create or replace function public.step_on(p_perm text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.role_perms where perm = p_perm)
      or exists (select 1 from public.user_perms up join public.profiles p on p.id = up.user_id
                 where up.perm = p_perm and up.allow and p.role <> 'pending')
$$;

create or replace function public.set_user_perm(p_user uuid, p_perm text, p_allow boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if public.my_role() <> 'admin' then raise exception 'تعديل الصلاحيات لمدير النظام فقط'; end if;
  -- boq.approve is counted per role (every ticked role signs), so it stays role-only.
  if p_perm not in ('proj.create', 'proj.request', 'proj.approve', 'proj.edit', 'boq.add', 'boq.edit', 'boq.progress',
                    'sched.approve', 'mr.head', 'mr.price', 'mr.qs', 'mr.final', 'mr.po', 'pc.approve', 'vo.approve',
                    'fin.view', 'fin.record', 'money.view', 'sup.view', 'sup.edit', 'reports.view', 'ai.use') then
    raise exception 'صلاحية غير معروفة: %', p_perm; end if;
  insert into public.user_perms (user_id, perm, allow) values (p_user, p_perm, p_allow)
  on conflict (user_id, perm) do update set allow = excluded.allow;
end $$;
revoke all on function public.set_user_perm(uuid, text, boolean) from public, anon;
grant execute on function public.set_user_perm(uuid, text, boolean) to authenticated;
