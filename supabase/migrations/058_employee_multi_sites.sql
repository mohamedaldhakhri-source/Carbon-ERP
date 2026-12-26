-- An employee can belong to several company locations (Mohamed 2026-12-26).
-- employees.site_ids = allowed company places; site_id stays the first one (lists/filters).
-- att_self_punch now accepts the nearest of: site_ids ∪ site_id ∪ project_id (none set = any place).
-- Function body as applied: see the live database (same as 057 with the place filter widened).
alter table public.employees add column if not exists site_ids uuid[] not null default '{}';
update public.employees set site_ids = array[site_id] where site_id is not null and site_ids = '{}';
