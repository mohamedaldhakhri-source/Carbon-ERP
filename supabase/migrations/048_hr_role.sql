-- New job role "الموارد البشرية" (Mohamed 2026-12-24): full HR section by role.
alter table public.profiles drop constraint profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('pending','admin','owner','gm','head','site','procurement','qs','finance','hr'));
alter table public.role_perms drop constraint role_perms_role_check;
alter table public.role_perms add constraint role_perms_role_check check (role in ('owner','gm','head','site','procurement','qs','finance','hr'));
insert into public.role_perms (perm, role) values ('hr.view','hr'), ('hr.edit','hr'), ('hr.salary','hr') on conflict do nothing;
create or replace function public.role_label(p_role text) returns text language sql immutable set search_path = '' as $$
  select case p_role when 'admin' then 'مدير النظام' when 'owner' then 'صاحب الشركة' when 'gm' then 'المدير العام' when 'head' then 'رئيس القسم'
    when 'site' then 'مهندس الموقع' when 'procurement' then 'المشتريات' when 'qs' then 'مهندس الكميات (QS)' when 'finance' then 'المالية'
    when 'hr' then 'الموارد البشرية' else p_role end
$$;
