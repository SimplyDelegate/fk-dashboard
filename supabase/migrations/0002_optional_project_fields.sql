-- Projects can be created without any details: name and company become optional.
alter table public.projects alter column name drop not null;
alter table public.projects drop constraint if exists projects_name_check;
alter table public.projects alter column company_id drop not null;
