-- HR or project editors set where each project's attendance device should be (centre + radius in metres).
create or replace function public.set_att_site(p_project uuid, p_lat double precision, p_lng double precision, p_radius integer)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.mfa_ok() then raise exception 'أكمل التحقق بخطوتين أولاً'; end if;
  if not (public.can('hr.edit') or public.can('proj.edit')) then raise exception 'ما عندك صلاحية تحديد موقع الحضور'; end if;
  if (p_lat is null) <> (p_lng is null) or p_lat not between -90 and 90 or p_lng not between -180 and 180 then raise exception 'الإحداثيات غير صحيحة'; end if;
  update public.projects set att_lat = p_lat, att_lng = p_lng, att_radius = coalesce(p_radius, 300) where id = p_project;
end $$;
grant execute on function public.set_att_site(uuid, double precision, double precision, integer) to authenticated;
