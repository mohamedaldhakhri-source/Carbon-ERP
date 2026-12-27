-- 063: "حذف البصمة" did nothing: employee_faces has no select policy, so removing it from the browser matched 0 rows.
-- Admin clears a face through this function; an empty samples list counts as "no face" everywhere.
create or replace function public.face_clear(p_emp uuid)
returns void language plpgsql security definer set search_path to '' as $$
begin
  if not public.mfa_ok() then raise exception 'أكمل التحقق بخطوتين أولاً'; end if;
  if public.my_role() <> 'admin' then raise exception 'حذف بصمة الوجه لمدير النظام فقط'; end if;
  update public.employee_faces set samples = '[]'::jsonb, updated_at = now() where employee_id = p_emp;
end $$;
revoke all on function public.face_clear(uuid) from public, anon;
grant execute on function public.face_clear(uuid) to authenticated;

create or replace function public.face_status() returns table (employee_id uuid, consent_on date, consent_path text, updated_at timestamptz)
language sql stable security definer set search_path to '' as $$
  select f.employee_id, f.consent_on, f.consent_path, f.updated_at from public.employee_faces f
  where public.mfa_ok() and (public.can('hr.view') or public.can('hr.edit')) and jsonb_array_length(f.samples) > 0
$$;

create or replace function public.att_me() returns jsonb language sql stable security definer set search_path to '' as $function$
  select jsonb_build_object('emp', e.id, 'name', e.full_name, 'no', e.emp_no,
    'face', exists (select 1 from public.employee_faces f where f.employee_id = e.id and jsonb_array_length(f.samples) > 0),
    'today', coalesce((select jsonb_agg(jsonb_build_object('kind', a.kind, 'at', a.at, 'outside', a.outside, 'project', a.project_id, 'site', a.site_id) order by a.at)
      from public.attendance a where a.employee_id = e.id and a.at > now() - interval '18 hours'), '[]'::jsonb))
  from public.employees e where e.profile_id = auth.uid() and public.mfa_ok()
$function$;

create or replace function public.kiosk_employees() returns table (id uuid, emp_no text, full_name text, name_ar text, job_title text, has_face boolean)
language sql stable security definer set search_path to '' as $function$
  select e.id, e.emp_no, e.full_name, e.name_ar, e.job_title, exists (select 1 from public.employee_faces f where f.employee_id = e.id and jsonb_array_length(f.samples) > 0)
  from public.employees e
  where public.mfa_ok() and public.can('att.enroll') and e.status in ('active', 'leave')
  order by e.full_name
$function$;

create or replace function public.kiosk_set_face(p_emp uuid, p_samples jsonb, p_consent_on date)
returns void language plpgsql security definer set search_path to '' as $function$
declare s jsonb;
begin
  if not public.mfa_ok() then raise exception 'أكمل التحقق بخطوتين أولاً'; end if;
  if not public.can('att.enroll') then raise exception 'لا تملك صلاحية تسجيل البصمات'; end if;
  if p_consent_on is null then raise exception 'يجب الحصول على موافقة الموظف قبل تسجيل وجهه'; end if;
  if not exists (select 1 from public.employees where id = p_emp and status in ('active', 'leave')) then raise exception 'الموظف غير موجود'; end if;
  if exists (select 1 from public.employee_faces where employee_id = p_emp and jsonb_array_length(samples) > 0) then raise exception 'بصمة هذا الموظف مسجلة. تغييرها من الموارد البشرية.'; end if;
  if jsonb_typeof(p_samples) <> 'array' or jsonb_array_length(p_samples) not between 3 and 10 then raise exception 'عينات الوجه غير صحيحة'; end if;
  for s in select * from jsonb_array_elements(p_samples) loop
    if jsonb_typeof(s) <> 'array' or jsonb_array_length(s) <> 128 then raise exception 'عينات الوجه غير صحيحة'; end if;
  end loop;
  perform public.face_unique_check(p_samples, p_emp);
  insert into public.employee_faces (employee_id, samples, consent_on) values (p_emp, p_samples, p_consent_on)
  on conflict (employee_id) do update set samples = excluded.samples, consent_on = excluded.consent_on, updated_at = now(), created_by = auth.uid();
end $function$;

