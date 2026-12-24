-- Face attendance (Mohamed 2026-12-24). A device at the site reads the face, checks the person is live,
-- and sends the face signature (128 numbers) with the GPS fix and a snapshot. The server finds the
-- employee, so face signatures never leave the database. Signatures are biometric data: only HR
-- (hr.edit) stores them, after the employee's written consent, and nobody can read them back.
-- Permissions: att.kiosk (the attendance device account, per person), hr.view / hr.edit for the records.

-- Site location for each project (the attendance device checks the punch is inside it).
alter table public.projects add column if not exists att_lat double precision;
alter table public.projects add column if not exists att_lng double precision;
alter table public.projects add column if not exists att_radius integer not null default 300 check (att_radius between 30 and 5000);

create table if not exists public.employee_faces (
  employee_id uuid primary key references public.employees(id) on delete cascade,
  samples jsonb not null,            -- array of 128-number arrays
  consent_on date not null,
  consent_path text,
  created_by uuid references public.profiles(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.employee_faces enable row level security;
-- No select policy: the signatures are only read inside the functions below.
create policy two_step on public.employee_faces as restrictive for all to authenticated using (public.mfa_ok()) with check (public.mfa_ok());
create policy face_del on public.employee_faces for delete using ((select public.can('hr.edit')));

create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  kind text not null check (kind in ('in', 'out')),
  at timestamptz not null,
  recorded_at timestamptz not null default now(),
  source text not null default 'kiosk' check (source in ('kiosk', 'phone', 'manual')),
  offline boolean not null default false,
  lat double precision,
  lng double precision,
  accuracy double precision,
  distance_m integer,                -- from the project's site point
  outside boolean not null default false,
  match_score real,                  -- face distance (lower is closer)
  photo_path text,
  device text,
  note text,
  created_by uuid references public.profiles(id) default auth.uid()
);
create index if not exists attendance_emp_at on public.attendance(employee_id, at);
create index if not exists attendance_at on public.attendance(at);
alter table public.attendance enable row level security;
create policy att_read on public.attendance for select using ((select public.can('hr.view')) or (select public.can('hr.edit')));
create policy att_ins on public.attendance for insert with check ((select public.can('hr.edit')) and source = 'manual');
create policy att_upd on public.attendance for update using ((select public.can('hr.edit')));
create policy att_del on public.attendance for delete using ((select public.can('hr.edit')));
create policy two_step on public.attendance as restrictive for all to authenticated using (public.mfa_ok()) with check (public.mfa_ok());
create trigger audit_attendance after insert or update or delete on public.attendance for each row execute function public.audit_row();
create trigger audit_employee_faces after insert or update or delete on public.employee_faces for each row execute function public.audit_row();

-- Snapshots go under hr/att/; the device account may upload there.
alter policy hr_files_write on storage.objects
  with check (bucket_id <> 'attachments' or name not like 'hr/%' or (select public.can('hr.edit'))
              or (name like 'hr/att/%' and (select public.can('att.kiosk'))));

create or replace function public.face_dist(a jsonb, b jsonb) returns double precision
language sql immutable set search_path = '' as $$
  select sqrt(sum(power((x.v)::double precision - (y.v)::double precision, 2)))
  from jsonb_array_elements_text(a) with ordinality x(v, i)
  join jsonb_array_elements_text(b) with ordinality y(v, i) using (i)
$$;

-- HR saves an employee's face samples (3 to 10 signatures of 128 numbers).
create or replace function public.set_employee_face(p_emp uuid, p_samples jsonb, p_consent_on date, p_consent_path text)
returns void language plpgsql security definer set search_path = '' as $$
declare s jsonb;
begin
  if not public.mfa_ok() then raise exception 'أكمل التحقق بخطوتين أولاً'; end if;
  if not public.can('hr.edit') then raise exception 'تسجيل الوجه للموارد البشرية فقط'; end if;
  if p_consent_on is null then raise exception 'لازم موافقة الموظف قبل تسجيل وجهه'; end if;
  if jsonb_typeof(p_samples) <> 'array' or jsonb_array_length(p_samples) not between 3 and 10 then raise exception 'عينات الوجه غير صحيحة'; end if;
  for s in select * from jsonb_array_elements(p_samples) loop
    if jsonb_typeof(s) <> 'array' or jsonb_array_length(s) <> 128 then raise exception 'عينات الوجه غير صحيحة'; end if;
  end loop;
  insert into public.employee_faces (employee_id, samples, consent_on, consent_path)
  values (p_emp, p_samples, p_consent_on, p_consent_path)
  on conflict (employee_id) do update set samples = excluded.samples, consent_on = excluded.consent_on,
    consent_path = coalesce(excluded.consent_path, public.employee_faces.consent_path), updated_at = now(), created_by = auth.uid();
end $$;
grant execute on function public.set_employee_face(uuid, jsonb, date, text) to authenticated;

-- Which employees have a face registered (no signatures returned).
create or replace function public.face_status() returns table (employee_id uuid, consent_on date, consent_path text, updated_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select f.employee_id, f.consent_on, f.consent_path, f.updated_at from public.employee_faces f
  where public.mfa_ok() and (public.can('hr.view') or public.can('hr.edit'))
$$;
grant execute on function public.face_status() to authenticated;

-- Projects the attendance device can be set to.
create or replace function public.kiosk_sites() returns table (id uuid, name text, short_name text, att_lat double precision, att_lng double precision, att_radius integer)
language sql stable security definer set search_path = '' as $$
  select p.id, p.name, p.short_name, p.att_lat, p.att_lng, p.att_radius from public.projects p
  where public.mfa_ok() and (public.can('att.kiosk') or public.can('hr.edit')) and p.status <> 'closed'
  order by p.name
$$;
grant execute on function public.kiosk_sites() to authenticated;

-- The device sends a face signature; the server finds the employee and records in or out.
-- Threshold 0.5 (face-api.js recommends 0.6; stricter to avoid mix-ups). A second punch within
-- 2 minutes is ignored. Offline punches carry their own time (up to 3 days old).
create or replace function public.att_punch(p_desc jsonb, p_project uuid, p_lat double precision, p_lng double precision,
  p_accuracy double precision, p_photo text, p_at timestamptz default null, p_device text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare best uuid; d double precision; e record; pr record; t timestamptz; last record; k text; dist integer; outside boolean := false;
begin
  if not public.mfa_ok() then raise exception 'أكمل التحقق بخطوتين أولاً'; end if;
  if not public.can('att.kiosk') then raise exception 'هذا الحساب مو جهاز حضور'; end if;
  if jsonb_typeof(p_desc) <> 'array' or jsonb_array_length(p_desc) <> 128 then raise exception 'بصمة الوجه غير صحيحة'; end if;
  t := coalesce(p_at, now());
  if t > now() + interval '5 minutes' or t < now() - interval '3 days' then raise exception 'وقت البصمة غير صحيح'; end if;
  select f.employee_id, min(public.face_dist(s.v, p_desc)) as md into best, d
  from public.employee_faces f cross join lateral jsonb_array_elements(f.samples) s(v)
  join public.employees em on em.id = f.employee_id and em.status in ('active', 'leave')
  group by f.employee_id order by 2 limit 1;
  if best is null or d > 0.5 then return jsonb_build_object('ok', false, 'reason', 'unknown', 'score', d); end if;
  select id, full_name, name_ar, emp_no into e from public.employees where id = best;
  select * into last from public.attendance a where a.employee_id = best and a.at > t - interval '16 hours' and a.at <= t order by a.at desc limit 1;
  if last.id is not null and last.at > t - interval '2 minutes' then
    return jsonb_build_object('ok', true, 'dup', true, 'kind', last.kind, 'name', e.full_name, 'name_ar', e.name_ar, 'no', e.emp_no, 'at', last.at);
  end if;
  k := case when last.id is not null and last.kind = 'in' then 'out' else 'in' end;
  select att_lat, att_lng, att_radius into pr from public.projects where id = p_project;
  if pr.att_lat is not null and p_lat is not null then
    dist := round(2 * 6371000 * asin(sqrt(power(sin(radians(p_lat - pr.att_lat) / 2), 2) +
      cos(radians(pr.att_lat)) * cos(radians(p_lat)) * power(sin(radians(p_lng - pr.att_lng) / 2), 2))));
    outside := dist > pr.att_radius + least(coalesce(p_accuracy, 0), 200);
  end if;
  insert into public.attendance (employee_id, project_id, kind, at, source, offline, lat, lng, accuracy, distance_m, outside, match_score, photo_path, device)
  values (best, p_project, k, t, 'kiosk', p_at is not null, p_lat, p_lng, p_accuracy, dist, outside, d, p_photo, left(p_device, 80));
  return jsonb_build_object('ok', true, 'kind', k, 'name', e.full_name, 'name_ar', e.name_ar, 'no', e.emp_no, 'at', t, 'outside', outside, 'score', d);
end $$;
grant execute on function public.att_punch(jsonb, uuid, double precision, double precision, double precision, text, timestamptz, text) to authenticated;

-- Per-person keys accepted on the Users page.
create or replace function public.set_user_perm(p_user uuid, p_perm text, p_allow boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if public.my_role() <> 'admin' then raise exception 'تعديل الصلاحيات لمدير النظام فقط'; end if;
  if p_perm not in ('proj.create', 'proj.request', 'proj.approve', 'proj.edit', 'boq.add', 'boq.edit', 'boq.progress',
                    'sched.approve', 'mr.head', 'mr.price', 'mr.qs', 'mr.final', 'mr.po', 'pc.approve', 'vo.approve',
                    'fin.view', 'fin.record', 'money.view', 'sup.view', 'sup.edit', 'reports.view', 'ai.use',
                    'hr.view', 'hr.edit', 'hr.salary', 'users.add', 'att.kiosk') then
    raise exception 'صلاحية غير معروفة: %', p_perm; end if;
  insert into public.user_perms (user_id, perm, allow) values (p_user, p_perm, p_allow)
  on conflict (user_id, perm) do update set allow = excluded.allow;
end $$;
