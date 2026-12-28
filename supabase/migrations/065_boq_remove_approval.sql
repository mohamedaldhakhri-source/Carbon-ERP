-- 065: removing a BOQ item = QS (or boq.edit) asks with a reason, the company owner approves (Mohamed 2026-12-28).
-- Approved removal sets removed_at; the row stays for the record and for linked requests.
alter table public.boq_items add column if not exists del_req jsonb, add column if not exists removed_at timestamptz, add column if not exists removed_by uuid;

create or replace function public.boq_remove_request(p_item uuid, p_reason text)
returns void language plpgsql security definer set search_path to '' as $$
begin
  if not public.mfa_ok() then raise exception 'أكمل التحقق بخطوتين أولاً'; end if;
  if not (public.can('boq.edit') or public.my_role() = 'qs') then raise exception 'لا تملك صلاحية طلب إزالة البنود'; end if;
  if coalesce(trim(p_reason), '') = '' then raise exception 'اكتب سبب الإزالة'; end if;
  update public.boq_items set del_req = jsonb_build_object('by', auth.uid(), 'at', now(), 'reason', trim(p_reason))
  where id = p_item and removed_at is null;
end $$;

create or replace function public.boq_remove_decide(p_item uuid, p_ok boolean, p_note text)
returns void language plpgsql security definer set search_path to '' as $$
begin
  if not public.mfa_ok() then raise exception 'أكمل التحقق بخطوتين أولاً'; end if;
  if public.my_role() not in ('owner', 'admin') then raise exception 'الموافقة على إزالة البنود لصاحب الشركة فقط'; end if;
  if p_ok then
    update public.boq_items set removed_at = now(), removed_by = auth.uid(),
      del_req = del_req || jsonb_build_object('ok_by', auth.uid(), 'ok_at', now())
    where id = p_item and del_req is not null and removed_at is null;
  else
    update public.boq_items set del_req = null, decide_note = nullif(trim(coalesce(p_note, '')), '') where id = p_item;
  end if;
end $$;
revoke all on function public.boq_remove_request(uuid, text) from public, anon;
revoke all on function public.boq_remove_decide(uuid, boolean, text) from public, anon;
grant execute on function public.boq_remove_request(uuid, text) to authenticated;
grant execute on function public.boq_remove_decide(uuid, boolean, text) to authenticated;
