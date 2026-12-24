-- Employee numbers are plain numbers of 4+ digits, suggested automatically (next after the highest) and editable (Mohamed 2026-12-24).
create or replace function public.next_emp_no() returns text language sql security definer set search_path = '' as $$
  select (greatest(coalesce(max(emp_no::bigint) filter (where emp_no ~ '^[0-9]{1,15}$'), 1000), 1000) + 1)::text from public.employees
$$;
grant execute on function public.next_emp_no() to authenticated;
update public.employees set emp_no = (1000 + substring(emp_no from '([0-9]+)$')::int)::text where emp_no like 'CEC-EMP-%';
alter table public.employees alter column emp_no set default public.next_emp_no();
alter table public.employees add constraint employees_emp_no_digits check (emp_no ~ '^[0-9]{4,10}$');
