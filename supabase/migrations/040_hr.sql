-- HR (Mohamed 2026-12-24): employee records, their documents with expiry dates (renewals),
-- and pay kept in a separate table so only hr.salary holders can read it.
-- Permissions: hr.view (see employees), hr.edit (add / edit), hr.salary (see / edit pay).
-- Seeded for owner and GM; give an HR officer these per person from the Users page.
insert into public.role_perms (perm, role) values
  ('hr.view', 'owner'), ('hr.view', 'gm'), ('hr.edit', 'owner'), ('hr.edit', 'gm'), ('hr.salary', 'owner'), ('hr.salary', 'gm')
on conflict do nothing;

create sequence if not exists public.employee_no_seq;
create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  emp_no text not null unique default ('CEC-EMP-' || lpad(nextval('public.employee_no_seq')::text, 4, '0')),
  full_name text not null,
  name_ar text,
  photo_path text,
  nationality text,
  gender text check (gender in ('m', 'f')),
  birth_date date,
  marital text,
  phone text,
  email text,
  address text,
  emergency_name text,
  emergency_phone text,
  job_title text,
  department text,
  category text not null default 'office' check (category in ('office', 'site')),
  project_id uuid references public.projects(id) on delete set null,
  manager_id uuid references public.employees(id) on delete set null,
  profile_id uuid unique references public.profiles(id) on delete set null,
  join_date date,
  contract_type text check (contract_type in ('limited', 'unlimited', 'temporary', 'probation')),
  status text not null default 'active' check (status in ('active', 'leave', 'suspended', 'resigned', 'terminated')),
  leave_date date,
  civil_id text,
  passport_no text,
  notes text,
  created_by uuid references public.profiles(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists employees_project on public.employees(project_id);

create table if not exists public.employee_docs (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  kind text not null check (kind in ('passport', 'civil_id', 'resident_card', 'visa', 'labour_card', 'contract', 'insurance', 'medical', 'driving_license', 'certificate', 'other')),
  title text,
  doc_no text,
  issue_date date,
  expiry_date date,
  file_path text,
  renewed boolean not null default false,
  created_by uuid references public.profiles(id) default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists employee_docs_emp on public.employee_docs(employee_id);
create index if not exists employee_docs_expiry on public.employee_docs(expiry_date);

create table if not exists public.employee_pay (
  employee_id uuid primary key references public.employees(id) on delete cascade,
  basic numeric(12,3) not null default 0,
  housing numeric(12,3) not null default 0,
  transport numeric(12,3) not null default 0,
  other numeric(12,3) not null default 0,
  bank_name text,
  iban text,
  updated_at timestamptz not null default now()
);

alter table public.employees enable row level security;
alter table public.employee_docs enable row level security;
alter table public.employee_pay enable row level security;

create policy emp_read on public.employees for select using ((select public.can('hr.view')) or (select public.can('hr.edit')));
create policy emp_ins on public.employees for insert with check ((select public.can('hr.edit')));
create policy emp_upd on public.employees for update using ((select public.can('hr.edit')));
create policy empdoc_read on public.employee_docs for select using ((select public.can('hr.view')) or (select public.can('hr.edit')));
create policy empdoc_ins on public.employee_docs for insert with check ((select public.can('hr.edit')));
create policy empdoc_upd on public.employee_docs for update using ((select public.can('hr.edit')));
create policy emppay_read on public.employee_pay for select using ((select public.can('hr.salary')));
create policy emppay_ins on public.employee_pay for insert with check ((select public.can('hr.salary')));
create policy emppay_upd on public.employee_pay for update using ((select public.can('hr.salary')));
create policy two_step on public.employees as restrictive for all to authenticated using (public.mfa_ok()) with check (public.mfa_ok());
create policy two_step on public.employee_docs as restrictive for all to authenticated using (public.mfa_ok()) with check (public.mfa_ok());
create policy two_step on public.employee_pay as restrictive for all to authenticated using (public.mfa_ok()) with check (public.mfa_ok());

-- HR files (passport copies, IDs, contracts) live under hr/ in the attachments bucket: HR only.
create policy hr_files_read on storage.objects as restrictive for select to authenticated
  using (bucket_id <> 'attachments' or name not like 'hr/%' or (select public.can('hr.view')) or (select public.can('hr.edit')));
create policy hr_files_write on storage.objects as restrictive for insert to authenticated
  with check (bucket_id <> 'attachments' or name not like 'hr/%' or (select public.can('hr.edit')));

-- per-person permissions accept the HR keys too
create or replace function public.set_user_perm(p_user uuid, p_perm text, p_allow boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if public.my_role() <> 'admin' then raise exception 'تعديل الصلاحيات لمدير النظام فقط'; end if;
  if p_perm not in ('proj.create', 'proj.request', 'proj.approve', 'proj.edit', 'boq.add', 'boq.edit', 'boq.progress',
                    'sched.approve', 'mr.head', 'mr.price', 'mr.qs', 'mr.final', 'mr.po', 'pc.approve', 'vo.approve',
                    'fin.view', 'fin.record', 'money.view', 'sup.view', 'sup.edit', 'reports.view', 'ai.use',
                    'hr.view', 'hr.edit', 'hr.salary') then
    raise exception 'صلاحية غير معروفة: %', p_perm; end if;
  insert into public.user_perms (user_id, perm, allow) values (p_user, p_perm, p_allow)
  on conflict (user_id, perm) do update set allow = excluded.allow;
end $$;

create policy emp_admin_del on public.employees for delete using ((select public.my_role()) = 'admin');
create policy empdoc_del on public.employee_docs for delete using ((select public.can('hr.edit')));
create trigger audit_employees after insert or update or delete on public.employees for each row execute function public.audit_row();
create trigger audit_employee_docs after insert or update or delete on public.employee_docs for each row execute function public.audit_row();
create trigger audit_employee_pay after insert or update or delete on public.employee_pay for each row execute function public.audit_row();
