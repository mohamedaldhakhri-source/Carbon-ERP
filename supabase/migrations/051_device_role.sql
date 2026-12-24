-- 051: job role 'device' = attendance device account (site tablet). Gets att.kiosk + att.enroll.
alter table public.profiles drop constraint profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role = any (array['pending','admin','owner','gm','head','site','procurement','qs','finance','hr','device']));
alter table public.role_perms drop constraint role_perms_role_check;
alter table public.role_perms add constraint role_perms_role_check check (role = any (array['owner','gm','head','site','procurement','qs','finance','hr','device']));
insert into public.role_perms (perm, role) values ('att.kiosk', 'device'), ('att.enroll', 'device') on conflict do nothing;
create or replace function public.role_label(p_role text) returns text language sql immutable set search_path to '' as $$
  select case p_role when 'admin' then 'مدير النظام' when 'owner' then 'صاحب الشركة' when 'gm' then 'المدير العام' when 'head' then 'رئيس القسم'
    when 'site' then 'مهندس الموقع' when 'procurement' then 'المشتريات' when 'qs' then 'مهندس الكميات (QS)' when 'finance' then 'المالية'
    when 'hr' then 'الموارد البشرية' when 'device' then 'جهاز حضور' else p_role end
$$;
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
  if p_role not in ('owner', 'gm', 'head', 'site', 'procurement', 'qs', 'finance', 'hr', 'device') then raise exception 'دور غير معروف: %', p_role; end if;
  if p_on then insert into public.role_perms (perm, role) values (p_perm, p_role) on conflict do nothing;
  else update public.role_perms set perm = 'off:' || perm || ':' || substr(md5(random()::text || clock_timestamp()::text), 1, 10)
       where perm = p_perm and role = p_role; end if;
  if p_perm = 'boq.approve' then perform public.boq_settle(); end if;
end $$;
revoke all on function public.set_role_perm2(text, text, boolean) from public, anon;
grant execute on function public.set_role_perm2(text, text, boolean) to authenticated;
