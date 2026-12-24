-- New department: glass & aluminium workshop (Mohamed 2026-12-24).
create or replace function public.set_user_depts(p_user uuid, p_depts text[]) returns void
language plpgsql security definer set search_path = '' as $$
declare d text;
begin
  if public.my_role() <> 'admin' then raise exception 'إدارة المستخدمين لمدير النظام فقط'; end if;
  foreach d in array coalesce(p_depts, '{}') loop
    if d not in ('arch','interior','fitout','joinery','glass','contracting','supervision') then raise exception 'قسم غير معروف: %', d; end if;
  end loop;
  update public.profiles set depts = coalesce(p_depts, '{}'), dept = (coalesce(p_depts, '{}'))[1] where id = p_user;
end $$;

create or replace function public.set_item_depts(p_items jsonb)
returns integer language plpgsql security definer set search_path = '' as $$
declare r jsonb; n int := 0; d text; pid uuid;
begin
  if not public.can('boq.edit') then raise exception 'ما عندك صلاحية تغيير قسم البند'; end if;
  for r in select * from jsonb_array_elements(p_items) loop
    d := nullif(r->>'dept','');
    if d is not null and d not in ('arch','interior','fitout','joinery','glass','contracting','supervision') then raise exception 'قسم غير معروف: %', d; end if;
    update public.boq_items set dept = d where id = (r->>'id')::uuid returning project_id into pid;
    if pid is not null and d is not null then
      update public.projects set depts = array_append(depts, d) where id = pid and not (d = any(coalesce(depts, '{}')));
    end if;
    n := n + 1;
  end loop;
  return n;
end $$;

alter table public.profiles drop constraint profiles_dept_check;
alter table public.profiles add constraint profiles_dept_check check (dept in ('arch','interior','fitout','joinery','glass','contracting','supervision'));
alter table public.boq_items drop constraint boq_items_dept_check;
alter table public.boq_items add constraint boq_items_dept_check check (dept in ('arch','interior','fitout','joinery','glass','contracting','supervision'));
alter table public.tasks drop constraint tasks_dept_check;
alter table public.tasks add constraint tasks_dept_check check (dept in ('arch','interior','fitout','joinery','glass','contracting','supervision'));
