-- CRM: lead stages, contacts, activity history and a call list.
-- Run once in the Supabase SQL editor after 0004_deadlines.sql.
--
-- companies.contact_name / contact_email are copied into contacts and no
-- longer used by the app. They stay for now so the running deployment keeps
-- working until the new code is live; a later migration drops them.

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.lead_stage as enum ('new', 'contacted', 'meeting', 'proposal', 'won', 'lost');
create type public.next_step_kind as enum ('call', 'email', 'meeting', 'other');
create type public.activity_kind as enum ('note', 'call', 'email', 'letter', 'meeting', 'stage_change');
create type public.call_outcome as enum ('reached', 'no_answer', 'callback', 'not_interested');
-- Which lead pool a company belongs to: cold calling or the e-invoice mailing.
create type public.lead_channel as enum ('phone', 'mail');

-- ---------------------------------------------------------------------------
-- Companies: CRM fields
-- ---------------------------------------------------------------------------
alter table public.companies
  add column lead_stage public.lead_stage not null default 'new',
  add column channel public.lead_channel,
  add column priority text check (priority in ('A', 'B', 'C')),
  add column source text,
  add column industry text,
  add column legal_form text,
  add column size_hint text,
  add column street text,
  add column postal_code text,
  add column city text,
  add column website text,
  add column phone text,
  add column email text,
  add column lost_reason text,
  -- Objection to advertising (GDPR Art. 21): never contact again.
  add column do_not_contact boolean not null default false,
  add column next_step_kind public.next_step_kind,
  add column call_attempts integer not null default 0 check (call_attempts >= 0),
  add column last_mailed_on date,
  add column last_activity_at timestamptz;

-- Existing customers have already been won.
update public.companies set lead_stage = 'won' where status = 'customer';

create index companies_lead_stage_idx on public.companies (lead_stage);
create index companies_channel_idx on public.companies (channel);
create index companies_call_list_idx on public.companies (next_step_due)
  where next_step_kind = 'call';
create index companies_last_activity_idx on public.companies (last_activity_at);

-- Fuzzy, typo-tolerant search on names.
create extension if not exists pg_trgm with schema extensions;
create index companies_name_trgm_idx on public.companies
  using gin (name extensions.gin_trgm_ops);

-- ---------------------------------------------------------------------------
-- Contacts: people at a company
-- ---------------------------------------------------------------------------
create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  salutation text check (salutation in ('Herr', 'Frau')),
  name text,
  role text,
  email text,
  phone text,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint contacts_not_empty check (
    coalesce(trim(name), '') <> '' or coalesce(trim(email), '') <> '' or coalesce(trim(phone), '') <> ''
  )
);

create index contacts_company_idx on public.contacts (company_id);
create unique index contacts_one_primary_idx on public.contacts (company_id) where is_primary;
create index contacts_name_trgm_idx on public.contacts
  using gin (name extensions.gin_trgm_ops);

create trigger contacts_touch before update on public.contacts
  for each row execute function public.touch_updated_at();

insert into public.contacts (company_id, name, email, is_primary)
select id, contact_name, contact_email, true
from public.companies
where coalesce(trim(contact_name), '') <> '' or coalesce(trim(contact_email), '') <> '';

-- ---------------------------------------------------------------------------
-- Activities: an append-only history per company
-- ---------------------------------------------------------------------------
create table public.activities (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  kind public.activity_kind not null,
  call_outcome public.call_outcome,
  body text,
  author_id uuid references public.members (id) on delete set null,
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint activities_outcome_only_for_calls check ((kind = 'call') = (call_outcome is not null))
);

create index activities_company_idx on public.activities (company_id, occurred_at desc);
create index activities_calls_idx on public.activities (occurred_at desc) where kind = 'call';

-- The member behind the current request (null for SQL editor sessions).
create or replace function public.current_member_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select m.id from public.members m
  where lower(m.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  limit 1;
$$;

alter table public.activities alter column author_id set default public.current_member_id();

-- Every activity refreshes the company's "last contact"; letters also the
-- mailing date shown in the e-invoice list.
create or replace function public.activities_touch_company()
returns trigger
language plpgsql
as $$
declare
  sent_on date := (new.occurred_at at time zone 'Europe/Berlin')::date;
begin
  update public.companies
  set last_activity_at = greatest(coalesce(last_activity_at, new.occurred_at), new.occurred_at),
      last_mailed_on = case
        when new.kind = 'letter' then greatest(coalesce(last_mailed_on, sent_on), sent_on)
        else last_mailed_on
      end
  where id = new.company_id;
  return new;
end;
$$;

create trigger activities_touch_company after insert on public.activities
  for each row execute function public.activities_touch_company();

-- Stage and status stay consistent. Runs before companies_customer_since
-- (triggers fire in name order), so a won lead also gets customer_since.
create or replace function public.companies_crm_rules()
returns trigger
language plpgsql
as $$
begin
  if new.lead_stage = 'won' and new.status = 'lead'
     and (tg_op = 'INSERT' or old.lead_stage is distinct from 'won') then
    new.status := 'customer';
  end if;
  if new.status = 'customer' and (tg_op = 'INSERT' or old.status <> 'customer') then
    new.lead_stage := 'won';
  end if;
  if new.lead_stage <> 'lost' then
    new.lost_reason := null;
  end if;
  -- Nobody calls a company that objected.
  if new.do_not_contact then
    new.next_step_kind := null;
    new.is_focus := false;
  end if;
  return new;
end;
$$;

create trigger companies_crm_rules before insert or update on public.companies
  for each row execute function public.companies_crm_rules();

-- Stage changes are written to the history automatically.
create or replace function public.companies_log_stage_change()
returns trigger
language plpgsql
as $$
begin
  if old.lead_stage is distinct from new.lead_stage then
    insert into public.activities (company_id, kind, body)
    values (new.id, 'stage_change', old.lead_stage::text || '>' || new.lead_stage::text);
  end if;
  return null;
end;
$$;

create trigger companies_log_stage_change after update of lead_stage on public.companies
  for each row execute function public.companies_log_stage_change();

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
alter table public.contacts enable row level security;
alter table public.activities enable row level security;

create policy "members manage contacts" on public.contacts
  for all to authenticated using (public.is_member()) with check (public.is_member());

create policy "members manage activities" on public.activities
  for all to authenticated using (public.is_member()) with check (public.is_member());
