-- 050: role permissions can be toggled for every key and every role (incl. hr).
-- Unticking moves the row aside (perm = 'off:<perm>:<rand>') instead of removing it,
-- so every check that matches perm = '<key>' stops seeing it.
create or replace function public.set_role_perm2(p_perm text, p_role text, p_on boolean)
returns void language plpgsql security definer set search_path to '' as $$
begin
  if public.my_role() <> 'admin' then raise exception 'تعديل الصلاحيات لمدير النظام فقط'; end if;
  if not public.mfa_ok() then raise exception 'two-step required'; end if;
  if p_perm not in ('proj.create', 'proj.request', 'proj.approve', 'proj.edit', 'boq.add', 'boq.approve', 'boq.edit', 'boq.progress',
                    'sched.approve', 'mr.head', 'mr.price', 'mr.qs', 'mr.final', 'mr.po', 'pc.approve', 'vo.approve',
                    'fin.view', 'fin.record', 'money.view', 'sup.view', 'sup.edit', 'reports.view', 'ai.use',
                    'hr.view', 'hr.edit', 'hr.salary', 'users.add', 'att.kiosk', 'att.phone', 'att.enroll') then
    raise exception 'صلاحية غير معروفة: %', p_perm; end if;
  if p_role not in ('owner', 'gm', 'head', 'site', 'procurement', 'qs', 'finance', 'hr') then raise exception 'دور غير معروف: %', p_role; end if;
  if p_on then insert into public.role_perms (perm, role) values (p_perm, p_role) on conflict do nothing;
  else update public.role_perms set perm = 'off:' || perm || ':' || substr(md5(random()::text || clock_timestamp()::text), 1, 10)
       where perm = p_perm and role = p_role; end if;
  if p_perm = 'boq.approve' then perform public.boq_settle(); end if;
end $$;
revoke all on function public.set_role_perm2(text, text, boolean) from public, anon;
grant execute on function public.set_role_perm2(text, text, boolean) to authenticated;
