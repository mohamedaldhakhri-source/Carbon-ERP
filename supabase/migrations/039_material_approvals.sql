-- Material approvals (Mohamed 2026-12-22): before buying a material for a project, the client approves it.
-- Each approval belongs to a project, carries the client's signed approval, and is tied to a BOQ item,
-- or marked "outside the BOQ" with the reason. Own page (#approvals).
create table if not exists public.material_approvals (
  id uuid primary key default gen_random_uuid(),
  no text not null default public.next_doc_no('MA', 4),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  spec text,
  boq_item_id uuid references public.boq_items(id) on delete set null,
  outside_boq boolean not null default false,
  outside_reason text,
  client_ok_path text not null,
  decision text not null default 'approved' check (decision in ('approved', 'approved_notes', 'rejected')),
  client_notes text,
  approved_on date not null default (now() at time zone 'Asia/Muscat')::date,
  created_by uuid references public.profiles(id) default auth.uid(),
  created_at timestamptz not null default now(),
  -- outside the BOQ needs a reason (a BOQ item is required at insert; see ma_ins)
  constraint ma_boq_or_reason check (not outside_boq or (boq_item_id is null and length(trim(coalesce(outside_reason, ''))) > 0)),
  constraint ma_file check (length(client_ok_path) > 0)
);
create index if not exists material_approvals_project on public.material_approvals(project_id);
alter table public.material_approvals enable row level security;
create policy ma_read on public.material_approvals for select using ((select public.is_active()));
create policy ma_ins on public.material_approvals for insert
  with check ((select public.is_active()) and created_by = (select auth.uid()) and (outside_boq or boq_item_id is not null));
create policy ma_admin_upd on public.material_approvals for update using ((select public.my_role()) = 'admin');
create policy ma_admin_del on public.material_approvals for delete using ((select public.my_role()) = 'admin');
create policy two_step on public.material_approvals as restrictive for all to authenticated
  using (public.mfa_ok()) with check (public.mfa_ok());

-- audit trail like the other business tables
do $$ begin
  if exists (select 1 from pg_proc where proname = 'audit_row') then
    execute 'create trigger material_approvals_audit after insert or update or delete on public.material_approvals for each row execute function public.audit_row()';
  end if;
end $$;

-- Smart link (Mohamed 2026-12-22): a material request for a BOQ item may cite an approval
-- of the same project instead of uploading the client's approval again.
alter table public.material_requests add column if not exists approval_id uuid references public.material_approvals(id) on delete set null;

create or replace function public.require_client_ok() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  -- Not every material needs the client's approval (Mohamed 2026-12-22): it is optional,
  -- but a cited approval must belong to the same project and not be rejected.
  if new.approval_id is not null and not exists (
       select 1 from public.material_approvals a
        where a.id = new.approval_id and a.project_id = new.project_id and a.decision <> 'rejected') then
    raise exception 'اعتماد المادة غير صالح لهذا المشروع';
  end if;
  return new;
end $$;
