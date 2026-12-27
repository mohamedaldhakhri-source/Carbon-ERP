-- 064: when an item number changes, the item moves to the section its number says (2.3.3 -> section 2)
-- and the project's items are re-ordered by number (Mohamed 2026-12-27).
create or replace function public.boq_place(p_item uuid)
returns void language plpgsql security definer set search_path to '' as $$
declare it record; sec text;
begin
  if not public.mfa_ok() then raise exception 'أكمل التحقق بخطوتين أولاً'; end if;
  if not public.can('boq.edit') then raise exception 'لا تملك صلاحية تعديل البنود'; end if;
  select id, project_id, code, section_code into it from public.boq_items where id = p_item;
  if it.id is null then return; end if;
  sec := case when position('.' in coalesce(it.code, '')) > 0 then split_part(it.code, '.', 1) else it.section_code end;
  if sec is not null and sec <> '' then
    insert into public.boq_sections (project_id, code, name, sort)
    select it.project_id, sec, 'قسم ' || sec, coalesce((select max(sort) + 1 from public.boq_sections s where s.project_id = it.project_id), 0)
    where not exists (select 1 from public.boq_sections s where s.project_id = it.project_id and s.code = sec);
    update public.boq_items set section_code = sec where id = it.id and section_code is distinct from sec;
  end if;
  update public.boq_items b set sort = o.rn - 1
  from (select id, row_number() over (order by
          (select array_agg(case when x ~ '^\d+$' then lpad(x, 8, '0') else x end order by n)
             from unnest(string_to_array(coalesce(i.code, ''), '.')) with ordinality u(x, n)),
          i.sort) rn
        from public.boq_items i where i.project_id = it.project_id) o
  where b.id = o.id and b.sort is distinct from o.rn - 1;
end $$;
revoke all on function public.boq_place(uuid) from public, anon;
grant execute on function public.boq_place(uuid) to authenticated;
