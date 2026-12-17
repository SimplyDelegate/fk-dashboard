-- Lead groups: the sub-lists under "Leads" in the sidebar (Anrufe, E-Rechnung,
-- and any group the team adds later). Replaces the fixed companies.channel.
--
-- The kind decides how a group's page works:
--   call = call board (Anrufen | Angerufen) with call outcomes
--   mail = mailing list with "Flyer versendet" and mailing views
--   list = plain lead list
--
-- Run once in the Supabase SQL editor after 0005_crm.sql.

create type public.lead_group_kind as enum ('call', 'mail', 'list');

create table public.lead_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 40),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  kind public.lead_group_kind not null default 'list',
  position integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.lead_groups enable row level security;

create policy "members manage lead groups" on public.lead_groups
  for all to authenticated using (public.is_member()) with check (public.is_member());

insert into public.lead_groups (name, slug, kind, position) values
  ('Anrufe', 'anrufe', 'call', 1),
  ('E-Rechnung', 'e-rechnung', 'mail', 2);

alter table public.companies
  add column group_id uuid references public.lead_groups (id) on delete set null;

update public.companies c
set group_id = g.id
from public.lead_groups g
where g.slug = case c.channel when 'phone' then 'anrufe' when 'mail' then 'e-rechnung' end;

create index companies_group_idx on public.companies (group_id);

drop index if exists public.companies_channel_idx;
alter table public.companies drop column channel;
drop type public.lead_channel;
