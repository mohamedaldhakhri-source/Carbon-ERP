-- Company locations (Mohamed 2026-12-24): head office Muscat, Barka joinery, Rusayl glass & aluminium workshop,
-- and any others HR adds. Each employee can be assigned one; attendance devices and phone check-ins work
-- at these the same way as at project sites. A location id is accepted wherever a project id was
-- (att_punch p_project), so the function signatures stay the same.
create table if not exists public.work_sites (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  kind text not null default 'office' check (kind in ('office', 'workshop', 'store', 'other')),
  city text,
  lat double precision,
  lng double precision,
  radius integer not null default 200 check (radius between 30 and 5000),
  active boolean not null default true,
  created_by uuid references public.profiles(id) default auth.uid(),
  created_at timestamptz not null default now()
);
alter table public.work_sites enable row level security;
create policy ws_read on public.work_sites for select using ((select public.is_active()));
create policy ws_ins on public.work_sites for insert with check ((select public.can('hr.edit')));
create policy ws_upd on public.work_sites for update using ((select public.can('hr.edit')));
create policy two_step on public.work_sites as restrictive for all to authenticated using (public.mfa_ok()) with check (public.mfa_ok());
create trigger audit_work_sites after insert or update or delete on public.work_sites for each row execute function public.audit_row();
insert into public.work_sites (name, kind, city) values
  ('المكتب الرئيسي', 'office', 'مسقط'), ('المنجرة', 'workshop', 'بركاء'), ('ورشة الزجاج والألمنيوم', 'workshop', 'الرسيل');

alter table public.employees add column if not exists site_id uuid references public.work_sites(id) on delete set null;
alter table public.attendance add column if not exists site_id uuid references public.work_sites(id) on delete set null;

create or replace function public.kiosk_sites() returns table (id uuid, name text, short_name text, att_lat double precision, att_lng double precision, att_radius integer)
language sql stable security definer set search_path = '' as $$
  select * from (
    select w.id, w.name || coalesce(' - ' || w.city, ''), w.name || coalesce(' - ' || w.city, ''), w.lat, w.lng, w.radius from public.work_sites w
    where w.active and public.mfa_ok() and (public.can('att.kiosk') or public.can('hr.edit'))
    union all
    select p.id, p.name, p.short_name, p.att_lat, p.att_lng, p.att_radius from public.projects p
    where public.mfa_ok() and (public.can('att.kiosk') or public.can('hr.edit')) and p.status <> 'closed') x
$$;

create or replace function public.att_record(p_emp uuid, p_score double precision, p_project uuid, p_lat double precision, p_lng double precision,
  p_accuracy double precision, p_photo text, p_at timestamptz, p_offline boolean, p_source text, p_device text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare e record; c record; last record; k text; dist integer; outside boolean := false; pid uuid; sid uuid;
begin
  select id, full_name, name_ar, emp_no into e from public.employees where id = p_emp;
  select * into last from public.attendance a where a.employee_id = p_emp and a.at > p_at - interval '16 hours' and a.at <= p_at order by a.at desc limit 1;
  if last.id is not null and last.at > p_at - interval '2 minutes' then
    return jsonb_build_object('ok', true, 'dup', true, 'kind', last.kind, 'name', e.full_name, 'name_ar', e.name_ar, 'no', e.emp_no, 'at', last.at);
  end if;
  k := case when last.id is not null and last.kind = 'in' then 'out' else 'in' end;
  -- p_project is a project or a company location.
  select att_lat as lat, att_lng as lng, att_radius as r into c from public.projects where id = p_project;
  if found then pid := p_project;
  else select lat, lng, radius as r into c from public.work_sites where id = p_project; if found then sid := p_project; end if;
  end if;
  if c.lat is not null and p_lat is not null then
    dist := round(2 * 6371000 * asin(sqrt(power(sin(radians(p_lat - c.lat) / 2), 2) +
      cos(radians(c.lat)) * cos(radians(p_lat)) * power(sin(radians(p_lng - c.lng) / 2), 2))));
    outside := dist > c.r + least(coalesce(p_accuracy, 0), 200);
  elsif p_source = 'phone' then
    outside := true;
  end if;
  insert into public.attendance (employee_id, project_id, site_id, kind, at, source, offline, lat, lng, accuracy, distance_m, outside, match_score, photo_path, device)
  values (p_emp, pid, sid, k, p_at, p_source, p_offline, p_lat, p_lng, p_accuracy, dist, outside, p_score, p_photo, left(p_device, 80));
  return jsonb_build_object('ok', true, 'kind', k, 'name', e.full_name, 'name_ar', e.name_ar, 'no', e.emp_no, 'at', p_at, 'outside', outside, 'score', p_score, 'distance', dist, 'project', pid, 'site', sid);
end $$;
revoke all on function public.att_record(uuid, double precision, uuid, double precision, double precision, double precision, text, timestamptz, boolean, text, text) from public, anon, authenticated;

-- Phone: nearest project site or company location that has a position.
create or replace function public.att_self_punch(p_desc jsonb, p_lat double precision, p_lng double precision, p_accuracy double precision,
  p_photo text, p_device text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare emp uuid; d double precision; pid uuid;
begin
  if not public.mfa_ok() then raise exception 'أكمل التحقق بخطوتين أولاً'; end if;
  if not public.can('att.phone') then raise exception 'ما عندك صلاحية البصمة من الهاتف'; end if;
  select id into emp from public.employees where profile_id = auth.uid() and status in ('active', 'leave');
  if emp is null then raise exception 'حسابك مو مربوط بملف موظف. كلّم الموارد البشرية.'; end if;
  if jsonb_typeof(p_desc) <> 'array' or jsonb_array_length(p_desc) <> 128 then raise exception 'بصمة الوجه غير صحيحة'; end if;
  if p_lat is null or p_lng is null then raise exception 'لازم تفعّل الموقع (GPS) عشان تبصم'; end if;
  select min(public.face_dist(s.v, p_desc)) into d from public.employee_faces f cross join lateral jsonb_array_elements(f.samples) s(v) where f.employee_id = emp;
  if d is null then raise exception 'بصمة وجهك مو مسجلة. كلّم الموارد البشرية.'; end if;
  if d > 0.48 then return jsonb_build_object('ok', false, 'reason', 'mismatch', 'score', d); end if;
  select x.id into pid from (
    select p.id, p.att_lat as lat, p.att_lng as lng from public.projects p where p.att_lat is not null and p.status <> 'closed'
    union all select w.id, w.lat, w.lng from public.work_sites w where w.lat is not null and w.active) x
  order by 2 * asin(sqrt(power(sin(radians(p_lat - x.lat) / 2), 2) + cos(radians(x.lat)) * cos(radians(p_lat)) * power(sin(radians(p_lng - x.lng) / 2), 2))) limit 1;
  return public.att_record(emp, d, pid, p_lat, p_lng, p_accuracy, p_photo, now(), false, 'phone', p_device);
end $$;

create or replace function public.att_me() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('emp', e.id, 'name', e.full_name, 'no', e.emp_no,
    'face', exists (select 1 from public.employee_faces f where f.employee_id = e.id),
    'today', coalesce((select jsonb_agg(jsonb_build_object('kind', a.kind, 'at', a.at, 'outside', a.outside, 'project', a.project_id, 'site', a.site_id) order by a.at)
      from public.attendance a where a.employee_id = e.id and a.at > now() - interval '18 hours'), '[]'::jsonb))
  from public.employees e where e.profile_id = auth.uid() and public.mfa_ok()
$$;
