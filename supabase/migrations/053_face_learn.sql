-- 053: faster, friendlier face matching (Mohamed 2026-12-24: "it keeps refusing me").
-- * Own phone (1:1 check against the signed-in person only): threshold 0.55.
-- * Site device (1:N): threshold 0.52 with a 0.05 margin over the next person.
-- * Learning: a confident match (< 0.42) that looks different from the stored samples
--   (lighting, beard, glasses) is added to the person's samples: first 5 enrolled kept + latest 10 learned.
create or replace function public.face_learn(p_emp uuid, p_desc jsonb, p_d double precision)
returns void language plpgsql security definer set search_path to '' as $$
declare s jsonb; near double precision;
begin
  if p_d is null or p_d >= 0.42 then return; end if;
  select samples into s from public.employee_faces where employee_id = p_emp;
  if s is null then return; end if;
  select min(public.face_dist(x.v, p_desc)) into near from jsonb_array_elements(s) x(v);
  if near is not null and near < 0.2 then return; end if;
  s := s || jsonb_build_array(p_desc);
  if jsonb_array_length(s) > 15 then
    s := (select jsonb_agg(v order by i) from jsonb_array_elements(s) with ordinality a(v, i)
          where i <= 5 or i > jsonb_array_length(s) - 10);
  end if;
  update public.employee_faces set samples = s where employee_id = p_emp;
end $$;
revoke all on function public.face_learn(uuid, jsonb, double precision) from public, anon, authenticated;
create or replace function public.att_punch(p_desc jsonb, p_project uuid, p_lat double precision, p_lng double precision, p_accuracy double precision, p_photo text, p_at timestamp with time zone default null, p_device text default null)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare best uuid; d double precision; d2 double precision; t timestamptz; res jsonb;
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
  if best is null or d > 0.52 or (d2 is not null and d2 - d < 0.05) then
    return jsonb_build_object('ok', false, 'reason', 'unknown', 'score', d);
  end if;
  res := public.att_record(best, d, p_project, p_lat, p_lng, p_accuracy, p_photo, t, p_at is not null, 'kiosk', p_device);
  if d2 is null or d2 - d >= 0.1 then perform public.face_learn(best, p_desc, d); end if;
  return res;
end $$;
create or replace function public.att_self_punch(p_desc jsonb, p_lat double precision, p_lng double precision, p_accuracy double precision, p_photo text, p_device text default null)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare emp uuid; d double precision; pid uuid; res jsonb;
begin
  if not public.mfa_ok() then raise exception 'أكمل التحقق بخطوتين أولاً'; end if;
  if not public.can('att.phone') then raise exception 'ما عندك صلاحية البصمة من الهاتف'; end if;
  select id into emp from public.employees where profile_id = auth.uid() and status in ('active', 'leave');
  if emp is null then raise exception 'حسابك مو مربوط بملف موظف. كلّم الموارد البشرية.'; end if;
  if jsonb_typeof(p_desc) <> 'array' or jsonb_array_length(p_desc) <> 128 then raise exception 'بصمة الوجه غير صحيحة'; end if;
  if p_lat is null or p_lng is null then raise exception 'لازم تفعّل الموقع (GPS) عشان تبصم'; end if;
  select min(public.face_dist(s.v, p_desc)) into d from public.employee_faces f cross join lateral jsonb_array_elements(f.samples) s(v) where f.employee_id = emp;
  if d is null then raise exception 'بصمة وجهك مو مسجلة. كلّم الموارد البشرية.'; end if;
  if d > 0.55 then return jsonb_build_object('ok', false, 'reason', 'mismatch', 'score', d); end if;
  select x.id into pid from (
    select p.id, p.att_lat as lat, p.att_lng as lng from public.projects p where p.att_lat is not null and p.status <> 'closed'
    union all select w.id, w.lat, w.lng from public.work_sites w where w.lat is not null and w.active) x
  order by 2 * asin(sqrt(power(sin(radians(p_lat - x.lat) / 2), 2) + cos(radians(x.lat)) * cos(radians(p_lat)) * power(sin(radians(p_lng - x.lng) / 2), 2))) limit 1;
  res := public.att_record(emp, d, pid, p_lat, p_lng, p_accuracy, p_photo, now(), false, 'phone', p_device);
  perform public.face_learn(emp, p_desc, d);
  return res;
end $$;
