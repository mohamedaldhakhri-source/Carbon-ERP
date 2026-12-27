-- 2026-12-27: Mohamed's face was accepted on a colleague's account (score 0.511 < old 0.55).
-- Stricter matching for phone and kiosk, two-sample agreement, and tighter learning.
create or replace function public.face_learn(p_emp uuid, p_desc jsonb, p_d double precision)
returns void language plpgsql security definer set search_path to '' as $$
declare s jsonb; near double precision; anchor double precision;
begin
  -- only very confident matches are learned (was 0.42), anchored to the 5 enrolled samples
  if p_d is null or p_d >= 0.32 then return; end if;
  select samples into s from public.employee_faces where employee_id = p_emp;
  if s is null then return; end if;
  select min(public.face_dist(x.v, p_desc)) into anchor from jsonb_array_elements(s) with ordinality x(v, i) where i <= 5;
  if anchor is null or anchor >= 0.36 then return; end if;
  select min(public.face_dist(x.v, p_desc)) into near from jsonb_array_elements(s) x(v);
  if near is not null and near < 0.2 then return; end if;
  s := s || jsonb_build_array(p_desc);
  if jsonb_array_length(s) > 15 then
    s := (select jsonb_agg(v order by i) from jsonb_array_elements(s) with ordinality a(v, i)
          where i <= 5 or i > jsonb_array_length(s) - 10);
  end if;
  update public.employee_faces set samples = s where employee_id = p_emp;
end $$;
create or replace function public.att_punch(p_desc jsonb, p_project uuid, p_lat double precision, p_lng double precision, p_accuracy double precision, p_photo text, p_at timestamp with time zone default null, p_device text default null)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare best uuid; d double precision; ds double precision; d2 double precision; t timestamptz; res jsonb;
begin
  if not public.mfa_ok() then raise exception 'أكمل التحقق بخطوتين أولاً'; end if;
  if not public.can('att.kiosk') then raise exception 'هذا الحساب ليس جهاز حضور'; end if;
  if jsonb_typeof(p_desc) <> 'array' or jsonb_array_length(p_desc) <> 128 then raise exception 'بصمة الوجه غير صحيحة'; end if;
  t := coalesce(p_at, now());
  if t > now() + interval '5 minutes' or t < now() - interval '3 days' then raise exception 'وقت البصمة غير صحيح'; end if;
  with x as (
    select f.employee_id, public.face_dist(s.v, p_desc) dd
    from public.employee_faces f cross join lateral jsonb_array_elements(f.samples) s(v)
    join public.employees em on em.id = f.employee_id and em.status in ('active', 'leave')),
  m as (select employee_id, min(dd) md, (array_agg(dd order by dd))[2] md2 from x group by employee_id)
  select (select employee_id from m order by md limit 1), (select md from m order by md limit 1), (select md2 from m order by md limit 1), (select md from m order by md offset 1 limit 1)
  into best, d, ds, d2;
  if best is null or d > 0.42 or coalesce(ds, 1) > 0.48 or (d2 is not null and d2 - d < 0.08) then
    return jsonb_build_object('ok', false, 'reason', 'unknown', 'score', d);
  end if;
  res := public.att_record(best, d, p_project, p_lat, p_lng, p_accuracy, p_photo, t, p_at is not null, 'kiosk', p_device);
  if d2 is null or d2 - d >= 0.12 then perform public.face_learn(best, p_desc, d); end if;
  return res;
end $$;
create or replace function public.att_self_punch(p_desc jsonb, p_lat double precision, p_lng double precision, p_accuracy double precision, p_photo text, p_device text default null)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare e record; d double precision; d2 double precision; pl record; res jsonb; anyp boolean;
begin
  if not public.mfa_ok() then raise exception 'أكمل التحقق بخطوتين أولاً'; end if;
  if not public.can('att.phone') then raise exception 'ليست لديك صلاحية البصمة من الهاتف'; end if;
  select id, project_id, site_id, site_ids into e from public.employees where profile_id = auth.uid() and status in ('active', 'leave');
  if e.id is null then raise exception 'حسابك غير مرتبط بملف موظف. تواصل مع الموارد البشرية.'; end if;
  if jsonb_typeof(p_desc) <> 'array' or jsonb_array_length(p_desc) <> 128 then raise exception 'بصمة الوجه غير صحيحة'; end if;
  if p_lat is null or p_lng is null then raise exception 'يجب تفعيل تحديد الموقع (GPS) لتسجيل البصمة'; end if;
  -- strict match (2026-12-27: a different person scored 0.51 and was accepted at the old 0.55):
  -- best sample ≤ 0.42 AND a second enrolled sample ≤ 0.48, so one stray sample can't let someone else in.
  select min(x.dd), (array_agg(x.dd order by x.dd))[2] into d, d2 from (select public.face_dist(s.v, p_desc) dd from public.employee_faces f cross join lateral jsonb_array_elements(f.samples) s(v) where f.employee_id = e.id) x;
  if d is null then raise exception 'بصمة وجهك غير مسجلة. تواصل مع الموارد البشرية.'; end if;
  if d > 0.42 or coalesce(d2, 1) > 0.48 then return jsonb_build_object('ok', false, 'reason', 'mismatch', 'score', d); end if;
  anyp := e.project_id is null and e.site_id is null and coalesce(cardinality(e.site_ids), 0) = 0;
  select x.id, x.name, x.lat, x.lng, x.r, x.free,
    round(2 * 6371000 * asin(sqrt(power(sin(radians(p_lat - x.lat) / 2), 2) + cos(radians(x.lat)) * cos(radians(p_lat)) * power(sin(radians(p_lng - x.lng) / 2), 2))))::integer as m
  into pl from (
    select p.id, p.name, p.att_lat as lat, p.att_lng as lng, p.att_radius as r, p.att_free as free from public.projects p
      where p.id = e.project_id or (anyp and p.att_lat is not null and p.status <> 'closed')
    union all
    select w.id, w.name || coalesce(' - ' || w.city, ''), w.lat, w.lng, w.radius, w.att_free from public.work_sites w
      where (w.id = e.site_id or w.id = any(e.site_ids)) or (anyp and w.lat is not null and w.active)) x
  order by 7 nulls last limit 1;
  if pl.id is null then return jsonb_build_object('ok', false, 'reason', 'noplace'); end if;
  if not pl.free then
  if pl.lat is null then return jsonb_build_object('ok', false, 'reason', 'noloc', 'place', pl.name); end if;
  if coalesce(p_accuracy, 9999) > 100 then return jsonb_build_object('ok', false, 'reason', 'weak', 'accuracy', round(p_accuracy)); end if;
  if pl.m > coalesce(pl.r, 200) + least(p_accuracy, 50) then
    return jsonb_build_object('ok', false, 'reason', 'outside', 'place', pl.name, 'distance', pl.m, 'radius', coalesce(pl.r, 200));
  end if;
  end if;
  res := public.att_record(e.id, d, pl.id, p_lat, p_lng, p_accuracy, p_photo, now(), false, 'phone', p_device);
  perform public.face_learn(e.id, p_desc, d);
  return res || jsonb_build_object('place', pl.name);
end $$;
