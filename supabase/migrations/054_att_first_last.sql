-- 054: Mohamed 2026-12-24: first punch of the day (Oman time) is check-in, every later punch is check-out;
-- the day counts only the first and the last punch.
create or replace function public.att_record(p_emp uuid, p_score double precision, p_project uuid, p_lat double precision, p_lng double precision, p_accuracy double precision, p_photo text, p_at timestamp with time zone, p_offline boolean, p_source text, p_device text)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare e record; c record; last record; k text; dist integer; outside boolean := false; pid uuid; sid uuid; d0 timestamptz;
begin
  select id, full_name, name_ar, emp_no into e from public.employees where id = p_emp;
  select * into last from public.attendance a where a.employee_id = p_emp and a.at > p_at - interval '16 hours' and a.at <= p_at order by a.at desc limit 1;
  if last.id is not null and last.at > p_at - interval '2 minutes' then
    return jsonb_build_object('ok', true, 'dup', true, 'kind', last.kind, 'name', e.full_name, 'name_ar', e.name_ar, 'no', e.emp_no, 'at', last.at);
  end if;
  d0 := date_trunc('day', p_at at time zone 'Asia/Muscat') at time zone 'Asia/Muscat';
  k := case when exists (select 1 from public.attendance a where a.employee_id = p_emp and a.at >= d0 and a.at < p_at) then 'out' else 'in' end;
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
-- Only the system admin removes punches and face signatures (Mohamed 2026-12-24).
alter policy att_del on public.attendance using ((select public.my_role()) = 'admin');
alter policy face_del on public.employee_faces using ((select public.my_role()) = 'admin');
