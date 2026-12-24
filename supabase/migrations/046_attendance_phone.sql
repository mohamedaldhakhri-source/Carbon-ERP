-- Face attendance, part 2 (Mohamed 2026-12-24 chose both): the site device AND the employee's own phone.
-- Stricter matching: closest face must be under 0.48 and clearly closer (0.06) than anyone else.
-- Phone punches (att.phone, per person) only check against the signed-in person's own face, need GPS,
-- and are tied to the nearest project site.

-- Records one punch (in or out decided from the last punch within 16 hours). Internal: not callable by users.
create or replace function public.att_record(p_emp uuid, p_score double precision, p_project uuid, p_lat double precision, p_lng double precision,
  p_accuracy double precision, p_photo text, p_at timestamptz, p_offline boolean, p_source text, p_device text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare e record; pr record; last record; k text; dist integer; outside boolean := false;
begin
  select id, full_name, name_ar, emp_no into e from public.employees where id = p_emp;
  select * into last from public.attendance a where a.employee_id = p_emp and a.at > p_at - interval '16 hours' and a.at <= p_at order by a.at desc limit 1;
  if last.id is not null and last.at > p_at - interval '2 minutes' then
    return jsonb_build_object('ok', true, 'dup', true, 'kind', last.kind, 'name', e.full_name, 'name_ar', e.name_ar, 'no', e.emp_no, 'at', last.at);
  end if;
  k := case when last.id is not null and last.kind = 'in' then 'out' else 'in' end;
  select att_lat, att_lng, att_radius into pr from public.projects where id = p_project;
  if pr.att_lat is not null and p_lat is not null then
    dist := round(2 * 6371000 * asin(sqrt(power(sin(radians(p_lat - pr.att_lat) / 2), 2) +
      cos(radians(pr.att_lat)) * cos(radians(p_lat)) * power(sin(radians(p_lng - pr.att_lng) / 2), 2))));
    outside := dist > pr.att_radius + least(coalesce(p_accuracy, 0), 200);
  elsif p_source = 'phone' then
    outside := true;
  end if;
  insert into public.attendance (employee_id, project_id, kind, at, source, offline, lat, lng, accuracy, distance_m, outside, match_score, photo_path, device)
  values (p_emp, p_project, k, p_at, p_source, p_offline, p_lat, p_lng, p_accuracy, dist, outside, p_score, p_photo, left(p_device, 80));
  return jsonb_build_object('ok', true, 'kind', k, 'name', e.full_name, 'name_ar', e.name_ar, 'no', e.emp_no, 'at', p_at, 'outside', outside, 'score', p_score, 'distance', dist, 'project', p_project);
end $$;
revoke all on function public.att_record(uuid, double precision, uuid, double precision, double precision, double precision, text, timestamptz, boolean, text, text) from public, anon, authenticated;

-- Site device.
create or replace function public.att_punch(p_desc jsonb, p_project uuid, p_lat double precision, p_lng double precision,
  p_accuracy double precision, p_photo text, p_at timestamptz default null, p_device text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare best uuid; d double precision; d2 double precision; t timestamptz;
begin
  if not public.mfa_ok() then raise exception 'أكمل التحقق بخطوتين أولاً'; end if;
  if not public.can('att.kiosk') then raise exception 'هذا الحساب مو جهاز حضور'; end if;
  if jsonb_typeof(p_desc) <> 'array' or jsonb_array_length(p_desc) <> 128 then raise exception 'بصمة الوجه غير صحيحة'; end if;
  t := coalesce(p_at, now());
  if t > now() + interval '5 minutes' or t < now() - interval '3 days' then raise exception 'وقت البصمة غير صحيح'; end if;
  with m as (
    select f.employee_id, min(public.face_dist(s.v, p_desc)) as md
    from public.employee_faces f cross join lateral jsonb_array_elements(f.samples) s(v)
    join public.employees em on em.id = f.employee_id and em.status in ('active', 'leave')
    group by f.employee_id)
  select (select employee_id from m order by md limit 1), (select md from m order by md limit 1), (select md from m order by md offset 1 limit 1)
  into best, d, d2;
  if best is null or d > 0.48 or (d2 is not null and d2 - d < 0.06) then
    return jsonb_build_object('ok', false, 'reason', 'unknown', 'score', d);
  end if;
  return public.att_record(best, d, p_project, p_lat, p_lng, p_accuracy, p_photo, t, p_at is not null, 'kiosk', p_device);
end $$;

-- Employee's own phone: checked against their own registered face only.
create or replace function public.att_self_punch(p_desc jsonb, p_lat double precision, p_lng double precision, p_accuracy double precision,
  p_photo text, p_device text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare emp uuid; d double precision; pid uuid; pd double precision;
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
  -- Nearest project site that has a location.
  select p.id, 2 * 6371000 * asin(sqrt(power(sin(radians(p_lat - p.att_lat) / 2), 2) + cos(radians(p.att_lat)) * cos(radians(p_lat)) * power(sin(radians(p_lng - p.att_lng) / 2), 2)))
  into pid, pd from public.projects p where p.att_lat is not null and p.status <> 'closed' order by 2 limit 1;
  return public.att_record(emp, d, pid, p_lat, p_lng, p_accuracy, p_photo, now(), false, 'phone', p_device);
end $$;
grant execute on function public.att_self_punch(jsonb, double precision, double precision, double precision, text, text) to authenticated;

-- My own status for the phone screen: linked employee, face registered, today's punches.
create or replace function public.att_me() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('emp', e.id, 'name', e.full_name, 'no', e.emp_no,
    'face', exists (select 1 from public.employee_faces f where f.employee_id = e.id),
    'today', coalesce((select jsonb_agg(jsonb_build_object('kind', a.kind, 'at', a.at, 'outside', a.outside, 'project', a.project_id) order by a.at)
      from public.attendance a where a.employee_id = e.id and a.at > now() - interval '18 hours'), '[]'::jsonb))
  from public.employees e where e.profile_id = auth.uid() and public.mfa_ok()
$$;
grant execute on function public.att_me() to authenticated;

alter policy hr_files_write on storage.objects
  with check (bucket_id <> 'attachments' or name not like 'hr/%' or (select public.can('hr.edit'))
              or (name like 'hr/att/%' and ((select public.can('att.kiosk')) or (select public.can('att.phone')))));

create or replace function public.set_user_perm(p_user uuid, p_perm text, p_allow boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if public.my_role() <> 'admin' then raise exception 'تعديل الصلاحيات لمدير النظام فقط'; end if;
  if p_perm not in ('proj.create', 'proj.request', 'proj.approve', 'proj.edit', 'boq.add', 'boq.edit', 'boq.progress',
                    'sched.approve', 'mr.head', 'mr.price', 'mr.qs', 'mr.final', 'mr.po', 'pc.approve', 'vo.approve',
                    'fin.view', 'fin.record', 'money.view', 'sup.view', 'sup.edit', 'reports.view', 'ai.use',
                    'hr.view', 'hr.edit', 'hr.salary', 'users.add', 'att.kiosk', 'att.phone') then
    raise exception 'صلاحية غير معروفة: %', p_perm; end if;
  insert into public.user_perms (user_id, perm, allow) values (p_user, p_perm, p_allow)
  on conflict (user_id, perm) do update set allow = excluded.allow;
end $$;
