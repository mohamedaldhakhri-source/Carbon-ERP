-- A project or company place can accept phone punches without the location check
-- (Mohamed 2026-12-26: "an option to ignore the project location"). GPS is still saved.
alter table public.projects add column if not exists att_free boolean not null default false;
alter table public.work_sites add column if not exists att_free boolean not null default false;
create or replace function public.set_att_site2(p_project uuid, p_lat double precision, p_lng double precision, p_radius integer, p_free boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.mfa_ok() then raise exception 'أكمل التحقق بخطوتين أولاً'; end if;
  if not (public.can('hr.edit') or public.can('proj.edit')) then raise exception 'ليست لديك صلاحية تحديد موقع الحضور'; end if;
  if (p_lat is null) <> (p_lng is null) or p_lat not between -90 and 90 or p_lng not between -180 and 180 then raise exception 'الإحداثيات غير صحيحة'; end if;
  update public.projects set att_lat = p_lat, att_lng = p_lng, att_radius = coalesce(p_radius, 300), att_free = coalesce(p_free, false) where id = p_project;
end $$;
revoke all on function public.set_att_site2(uuid, double precision, double precision, integer, boolean) from public, anon;
grant execute on function public.set_att_site2(uuid, double precision, double precision, integer, boolean) to authenticated;
create or replace function public.att_self_punch(p_desc jsonb, p_lat double precision, p_lng double precision, p_accuracy double precision, p_photo text, p_device text default null)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare e record; d double precision; pl record; dist integer; res jsonb;
begin
  if not public.mfa_ok() then raise exception 'أكمل التحقق بخطوتين أولاً'; end if;
  if not public.can('att.phone') then raise exception 'ليست لديك صلاحية البصمة من الهاتف'; end if;
  select id, project_id, site_id into e from public.employees where profile_id = auth.uid() and status in ('active', 'leave');
  if e.id is null then raise exception 'حسابك غير مرتبط بملف موظف. تواصل مع الموارد البشرية.'; end if;
  if jsonb_typeof(p_desc) <> 'array' or jsonb_array_length(p_desc) <> 128 then raise exception 'بصمة الوجه غير صحيحة'; end if;
  if p_lat is null or p_lng is null then raise exception 'يجب تفعيل تحديد الموقع (GPS) لتسجيل البصمة'; end if;
  select min(public.face_dist(s.v, p_desc)) into d from public.employee_faces f cross join lateral jsonb_array_elements(f.samples) s(v) where f.employee_id = e.id;
  if d is null then raise exception 'بصمة وجهك غير مسجلة. تواصل مع الموارد البشرية.'; end if;
  if d > 0.55 then return jsonb_build_object('ok', false, 'reason', 'mismatch', 'score', d); end if;
  -- the allowed place(s), nearest first
  select x.id, x.name, x.lat, x.lng, x.r, x.free,
    round(2 * 6371000 * asin(sqrt(power(sin(radians(p_lat - x.lat) / 2), 2) + cos(radians(x.lat)) * cos(radians(p_lat)) * power(sin(radians(p_lng - x.lng) / 2), 2))))::integer as m
  into pl from (
    select p.id, p.name, p.att_lat as lat, p.att_lng as lng, p.att_radius as r, p.att_free as free from public.projects p
      where (e.project_id is not null and p.id = e.project_id) or (e.project_id is null and e.site_id is null and p.att_lat is not null and p.status <> 'closed')
    union all
    select w.id, w.name || coalesce(' - ' || w.city, ''), w.lat, w.lng, w.radius, w.att_free from public.work_sites w
      where (e.project_id is null and e.site_id is not null and w.id = e.site_id) or (e.project_id is null and e.site_id is null and w.lat is not null and w.active)) x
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
