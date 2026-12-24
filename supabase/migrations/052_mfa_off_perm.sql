-- 052: permission 'mfa.off' = sign in without two-step (Mohamed 2026-12-24, for attendance devices).
-- Given per role (#perms) or per person; never applies to a system admin.
create or replace function public.mfa_exempt() returns boolean language sql stable security definer set search_path to '' as $$
  select coalesce((select pr.role not in ('admin', 'pending')
      and coalesce((select up.allow from public.user_perms up where up.user_id = pr.id and up.perm = 'mfa.off'),
                   exists (select 1 from public.role_perms rp where rp.perm = 'mfa.off' and rp.role = pr.role))
    from public.profiles pr where pr.id = (select auth.uid())), false)
$$;
revoke all on function public.mfa_exempt() from public, anon;
grant execute on function public.mfa_exempt() to authenticated;
create or replace function public.mfa_ok() returns boolean language sql stable security definer set search_path to '' as $$
  select coalesce((select auth.jwt()->>'aal'), '') = 'aal2'
    or exists (select 1 from public.mfa_trusted_sessions t
               where t.session_id = nullif((select auth.jwt()->>'session_id'), '')::uuid
                 and t.user_id = (select auth.uid()) and t.expires_at > now())
    or public.mfa_exempt()
$$;
create or replace function public.set_role_perm2(p_perm text, p_role text, p_on boolean)
returns void language plpgsql security definer set search_path to '' as $$
begin
  if public.my_role() <> 'admin' then raise exception 'تعديل الصلاحيات لمدير النظام فقط'; end if;
  if not public.mfa_ok() then raise exception 'two-step required'; end if;
  if p_perm not in ('proj.create', 'proj.request', 'proj.approve', 'proj.edit', 'boq.add', 'boq.approve', 'boq.edit', 'boq.progress',
                    'sched.approve', 'mr.head', 'mr.price', 'mr.qs', 'mr.final', 'mr.po', 'pc.approve', 'vo.approve',
                    'fin.view', 'fin.record', 'money.view', 'sup.view', 'sup.edit', 'reports.view', 'ai.use',
                    'hr.view', 'hr.edit', 'hr.salary', 'users.add', 'att.kiosk', 'att.phone', 'att.enroll', 'mfa.off') then
    raise exception 'صلاحية غير معروفة: %', p_perm; end if;
  if p_role not in ('owner', 'gm', 'head', 'site', 'procurement', 'qs', 'finance', 'hr', 'device') then raise exception 'دور غير معروف: %', p_role; end if;
  if p_on then insert into public.role_perms (perm, role) values (p_perm, p_role) on conflict do nothing;
  else update public.role_perms set perm = 'off:' || perm || ':' || substr(md5(random()::text || clock_timestamp()::text), 1, 10)
       where perm = p_perm and role = p_role; end if;
  if p_perm = 'boq.approve' then perform public.boq_settle(); end if;
end $$;
create or replace function public.set_user_perm(p_user uuid, p_perm text, p_allow boolean)
returns void language plpgsql security definer set search_path to '' as $$
begin
  if public.my_role() <> 'admin' then raise exception 'تعديل الصلاحيات لمدير النظام فقط'; end if;
  if p_perm not in ('proj.create', 'proj.request', 'proj.approve', 'proj.edit', 'boq.add', 'boq.edit', 'boq.progress',
                    'sched.approve', 'mr.head', 'mr.price', 'mr.qs', 'mr.final', 'mr.po', 'pc.approve', 'vo.approve',
                    'fin.view', 'fin.record', 'money.view', 'sup.view', 'sup.edit', 'reports.view', 'ai.use',
                    'hr.view', 'hr.edit', 'hr.salary', 'users.add', 'att.kiosk', 'att.phone', 'att.enroll', 'mfa.off') then
    raise exception 'صلاحية غير معروفة: %', p_perm; end if;
  insert into public.user_perms (user_id, perm, allow) values (p_user, p_perm, p_allow)
  on conflict (user_id, perm) do update set allow = excluded.allow;
end $$;
