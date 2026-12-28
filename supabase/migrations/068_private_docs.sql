-- Project documents can be private: only holders of docs.private (seeded owner, gm, finance, qs; adjustable per role/person) see the row and the file.
alter table public.project_docs add column if not exists private boolean not null default false;
insert into public.role_perms(perm, role)
select 'docs.private', r from unnest(array['owner', 'gm', 'finance', 'qs']) r
where not exists (select 1 from public.role_perms x where x.perm = 'docs.private' and x.role = r);
create policy docs_private_read on public.project_docs as restrictive for select to authenticated
  using (not private or (select public.can('docs.private')));
-- private files live under private/ in the attachments bucket
create policy private_files_read on storage.objects as restrictive for select to authenticated
  using (bucket_id <> 'attachments' or name not like 'private/%' or (select public.can('docs.private')));
create or replace function public.doc_set_private(p_id uuid, p_private boolean)
returns void language plpgsql security definer set search_path to '' as $$
begin
  if not public.mfa_ok() then raise exception 'أكمل التحقق بخطوتين أولاً'; end if;
  if not public.can('docs.private') then raise exception 'لا تملك صلاحية المستندات الخاصة'; end if;
  update public.project_docs set private = coalesce(p_private, false) where id = p_id;
  if not found then raise exception 'المستند غير موجود'; end if;
end $$;
revoke all on function public.doc_set_private(uuid, boolean) from public, anon;
grant execute on function public.doc_set_private(uuid, boolean) to authenticated;
-- 068b: switch with the file moved (client copies the file to private/ or docs/ first, then passes the new path)
create or replace function public.doc_set_private2(p_id uuid, p_private boolean, p_path text)
returns void language plpgsql security definer set search_path to '' as $$
begin
  if not public.mfa_ok() then raise exception 'أكمل التحقق بخطوتين أولاً'; end if;
  if not public.can('docs.private') then raise exception 'لا تملك صلاحية المستندات الخاصة'; end if;
  if p_path is not null and not exists (select 1 from storage.objects o where o.bucket_id = 'attachments' and o.name = p_path) then raise exception 'الملف غير موجود'; end if;
  if p_path is not null and (p_path like 'private/%') <> coalesce(p_private, false) then raise exception 'مسار الملف لا يطابق نوع المستند'; end if;
  update public.project_docs set private = coalesce(p_private, false), path = coalesce(p_path, path) where id = p_id;
  if not found then raise exception 'المستند غير موجود'; end if;
end $$;
revoke all on function public.doc_set_private2(uuid, boolean, text) from public, anon;
grant execute on function public.doc_set_private2(uuid, boolean, text) to authenticated;
