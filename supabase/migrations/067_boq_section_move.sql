-- 067: move a whole BOQ section to another number; the sections in between shift by one and every item number
-- follows (7.2 -> 1.2, 1.2 -> 2.2 ...). p_pos = the new section number (Mohamed 2026-12-28).
create or replace function public.boq_section_move(p_project uuid, p_code text, p_pos integer)
returns void language plpgsql security definer set search_path to '' as $$
declare f integer := p_code::integer; t integer := greatest(1, coalesce(p_pos, 1)); m jsonb := '{}'; r record;
begin
  if not public.mfa_ok() then raise exception 'أكمل التحقق بخطوتين أولاً'; end if;
  if not public.can('boq.edit') then raise exception 'لا تملك صلاحية تعديل البنود'; end if;
  if not exists (select 1 from public.boq_items b where b.project_id = p_project and b.section_code = p_code and b.removed_at is null) then raise exception 'القسم غير موجود'; end if;
  if f = t then return; end if;
  -- sections between the new and the old place shift by one; the others keep their numbers
  for r in select distinct b.section_code c from public.boq_items b where b.project_id = p_project and b.section_code ~ '^\d+$' loop
    if r.c::integer = f then m := m || jsonb_build_object(r.c, t::text);
    elsif f > t and r.c::integer >= t and r.c::integer < f then m := m || jsonb_build_object(r.c, (r.c::integer + 1)::text);
    elsif f < t and r.c::integer > f and r.c::integer <= t then m := m || jsonb_build_object(r.c, (r.c::integer - 1)::text);
    end if;
  end loop;
  update public.boq_items b
     set code = case when split_part(b.code, '.', 1) = b.section_code then (m ->> b.section_code) || substr(b.code, length(b.section_code) + 1) else b.code end,
         section_code = m ->> b.section_code
   where b.project_id = p_project and m ? b.section_code and (m ->> b.section_code) <> b.section_code;
  -- section names follow their section; an empty leftover sitting on a new number is parked out of the way
  update public.boq_sections s set code = 'old-' || s.code
   where s.project_id = p_project and s.code ~ '^\d+$' and not (m ? s.code) and exists (select 1 from jsonb_each_text(m) e where e.value = s.code);
  update public.boq_sections s
     set code = case when m ? s.code then m ->> s.code else (m ->> split_part(s.code, '.', 1)) || substr(s.code, length(split_part(s.code, '.', 1)) + 1) end
   where s.project_id = p_project and (m ? s.code or (s.code like '%.%' and m ? split_part(s.code, '.', 1)));
  update public.boq_items b set sort = o.rn - 1
  from (select i2.id, row_number() over (order by
          (select array_agg(case when x ~ '^\d+$' then lpad(x, 8, '0') else x end order by n)
             from unnest(string_to_array(coalesce(i2.code, ''), '.')) with ordinality u(x, n)), i2.sort) rn
        from public.boq_items i2 where i2.project_id = p_project) o
  where b.id = o.id and b.sort is distinct from o.rn - 1;
end $$;
revoke all on function public.boq_section_move(uuid, text, integer) from public, anon;
grant execute on function public.boq_section_move(uuid, text, integer) to authenticated;
