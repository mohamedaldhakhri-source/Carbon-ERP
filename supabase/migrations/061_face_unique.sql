-- 061: one face = one employee (Mohamed 2026-12-27). Enrolment is refused when the face already belongs to
-- someone else, and naming who has it. Learning never takes in a face that looks like another employee.
create or replace function public.face_owner(p_samples jsonb, p_except uuid)
returns table (employee_id uuid, dist double precision)
language sql stable security definer set search_path to '' as $$
  select f.employee_id, min(public.face_dist(a.v, b.v)) d
  from public.employee_faces f
  cross join lateral jsonb_array_elements(f.samples) b(v)
  cross join lateral jsonb_array_elements(p_samples) a(v)
  where f.employee_id is distinct from p_except
  group by f.employee_id
  having min(public.face_dist(a.v, b.v)) < 0.42
  order by 2 limit 1
$$;
revoke all on function public.face_owner(jsonb, uuid) from public, anon, authenticated;

create or replace function public.face_unique_check(p_samples jsonb, p_emp uuid)
returns void language plpgsql security definer set search_path to '' as $$
declare o uuid; e record;
begin
  select employee_id into o from public.face_owner(p_samples, p_emp);
  if o is null then return; end if;
  select full_name, name_ar, emp_no into e from public.employees where id = o;
  raise exception 'هذا الوجه مسجَّل مسبقاً باسم موظف آخر: % (%). لا يمكن تسجيل الوجه نفسه لشخصين. إن كان التسجيل السابق خطأً فأعد تسجيل ذلك الموظف بوجهه الصحيح أولاً.',
    coalesce(nullif(e.name_ar, ''), e.full_name), e.emp_no;
end $$;
revoke all on function public.face_unique_check(jsonb, uuid) from public, anon, authenticated;

create or replace function public.set_employee_face(p_emp uuid, p_samples jsonb, p_consent_on date, p_consent_path text)
returns void language plpgsql security definer set search_path to '' as $function$
declare s jsonb;
begin
  if not public.mfa_ok() then raise exception 'أكمل التحقق بخطوتين أولاً'; end if;
  if not public.can('hr.edit') then raise exception 'تسجيل الوجه للموارد البشرية فقط'; end if;
  if p_consent_on is null then raise exception 'يجب الحصول على موافقة الموظف قبل تسجيل وجهه'; end if;
  if jsonb_typeof(p_samples) <> 'array' or jsonb_array_length(p_samples) not between 3 and 10 then raise exception 'عينات الوجه غير صحيحة'; end if;
  for s in select * from jsonb_array_elements(p_samples) loop
    if jsonb_typeof(s) <> 'array' or jsonb_array_length(s) <> 128 then raise exception 'عينات الوجه غير صحيحة'; end if;
  end loop;
  perform public.face_unique_check(p_samples, p_emp);
  insert into public.employee_faces (employee_id, samples, consent_on, consent_path)
  values (p_emp, p_samples, p_consent_on, p_consent_path)
  on conflict (employee_id) do update set samples = excluded.samples, consent_on = excluded.consent_on,
    consent_path = coalesce(excluded.consent_path, public.employee_faces.consent_path), updated_at = now(), created_by = auth.uid();
end $function$;

create or replace function public.kiosk_set_face(p_emp uuid, p_samples jsonb, p_consent_on date)
returns void language plpgsql security definer set search_path to '' as $function$
declare s jsonb;
begin
  if not public.mfa_ok() then raise exception 'أكمل التحقق بخطوتين أولاً'; end if;
  if not public.can('att.enroll') then raise exception 'لا تملك صلاحية تسجيل البصمات'; end if;
  if p_consent_on is null then raise exception 'يجب الحصول على موافقة الموظف قبل تسجيل وجهه'; end if;
  if not exists (select 1 from public.employees where id = p_emp and status in ('active', 'leave')) then raise exception 'الموظف غير موجود'; end if;
  if exists (select 1 from public.employee_faces where employee_id = p_emp) then raise exception 'بصمة هذا الموظف مسجلة. تغييرها من الموارد البشرية.'; end if;
  if jsonb_typeof(p_samples) <> 'array' or jsonb_array_length(p_samples) not between 3 and 10 then raise exception 'عينات الوجه غير صحيحة'; end if;
  for s in select * from jsonb_array_elements(p_samples) loop
    if jsonb_typeof(s) <> 'array' or jsonb_array_length(s) <> 128 then raise exception 'عينات الوجه غير صحيحة'; end if;
  end loop;
  perform public.face_unique_check(p_samples, p_emp);
  insert into public.employee_faces (employee_id, samples, consent_on) values (p_emp, p_samples, p_consent_on);
end $function$;

-- Smart learning: keeps up with beard, glasses, light and age, but only from confident matches that do not
-- look like anyone else, so the stored face can never drift toward another person.
create or replace function public.face_learn(p_emp uuid, p_desc jsonb, p_d double precision)
returns void language plpgsql security definer set search_path to '' as $function$
declare s jsonb; near double precision; anchor double precision;
begin
  if p_d is null or p_d >= 0.32 then return; end if;
  select samples into s from public.employee_faces where employee_id = p_emp;
  if s is null then return; end if;
  select min(public.face_dist(x.v, p_desc)) into anchor from jsonb_array_elements(s) with ordinality x(v, i) where i <= 5;
  if anchor is null or anchor >= 0.36 then return; end if;
  select min(public.face_dist(x.v, p_desc)) into near from jsonb_array_elements(s) x(v);
  if near is not null and near < 0.2 then return; end if;
  if exists (select 1 from public.face_owner(jsonb_build_array(p_desc), p_emp)) then return; end if;
  s := s || jsonb_build_array(p_desc);
  if jsonb_array_length(s) > 15 then
    s := (select jsonb_agg(v order by i) from jsonb_array_elements(s) with ordinality a(v, i)
          where i <= 5 or i > jsonb_array_length(s) - 10);
  end if;
  update public.employee_faces set samples = s where employee_id = p_emp;
end $function$;
