-- A removed project goes to the trash: hidden from everyone but the system admin, who can restore it or remove it for good.
alter table public.projects add column if not exists trashed_at timestamptz, add column if not exists trashed_by uuid references public.profiles(id);
create policy projects_trash_hidden on public.projects as restrictive for select to authenticated
  using (trashed_at is null or (select public.my_role()) = 'admin');
create or replace function public.project_trash(p_id uuid, p_restore boolean default false)
returns void language plpgsql security definer set search_path to '' as $$
begin
  if not public.mfa_ok() then raise exception 'أكمل التحقق بخطوتين أولاً'; end if;
  if public.my_role() <> 'admin' then raise exception 'نقل المشاريع إلى سلة المحذوفات واسترجاعها لمسؤول النظام فقط'; end if;
  update public.projects set trashed_at = case when p_restore then null else now() end, trashed_by = case when p_restore then null else auth.uid() end where id = p_id;
  if not found then raise exception 'المشروع غير موجود'; end if;
end $$;
revoke all on function public.project_trash(uuid, boolean) from public, anon;
grant execute on function public.project_trash(uuid, boolean) to authenticated;
