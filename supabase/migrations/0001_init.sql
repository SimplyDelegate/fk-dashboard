-- Fuchs & Kien internal dashboard: initial schema
-- Run once in the Supabase SQL editor (or via `supabase db push`).

-- ---------------------------------------------------------------------------
-- Members: the only people allowed to use the app (matched by Google email)
-- ---------------------------------------------------------------------------
create table public.members (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  created_at timestamptz not null default now()
);

create or replace function public.is_member()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.members m
    where lower(m.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- Today's date in the company's time zone (Supabase runs in UTC)
create or replace function public.local_today()
returns date
language sql
stable
as $$
  select (now() at time zone 'Europe/Berlin')::date;
$$;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.company_status as enum ('lead', 'customer', 'inactive');
create type public.project_status as enum ('planned', 'active', 'waiting', 'done');

-- ---------------------------------------------------------------------------
-- Companies (leads and customers in one table)
-- ---------------------------------------------------------------------------
create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  status public.company_status not null default 'lead',
  contact_name text,
  contact_email text,
  owner_id uuid references public.members (id) on delete set null,
  next_step text,
  next_step_due date,
  is_focus boolean not null default false,
  note text,
  drive_url text,
  customer_since date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index companies_status_idx on public.companies (status);
create index companies_customer_since_idx on public.companies (customer_since);
create index companies_due_idx on public.companies (next_step_due) where next_step_due is not null;

-- ---------------------------------------------------------------------------
-- Projects
-- ---------------------------------------------------------------------------
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  status public.project_status not null default 'planned',
  owner_id uuid references public.members (id) on delete set null,
  deadline date,
  next_step text,
  next_step_due date,
  is_focus boolean not null default false,
  value_cents integer check (value_cents is null or value_cents >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index projects_company_idx on public.projects (company_id);
create index projects_status_idx on public.projects (status);
create index projects_due_idx on public.projects (next_step_due) where next_step_due is not null;

-- ---------------------------------------------------------------------------
-- Payments (revenue is the sum of these; later replaceable by Stripe sync)
-- ---------------------------------------------------------------------------
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete restrict,
  project_id uuid references public.projects (id) on delete set null,
  amount_cents integer not null check (amount_cents > 0),
  paid_on date not null default public.local_today(),
  note text,
  created_at timestamptz not null default now()
);

create index payments_paid_on_idx on public.payments (paid_on);
create index payments_company_idx on public.payments (company_id);

-- ---------------------------------------------------------------------------
-- Settings (single row)
-- ---------------------------------------------------------------------------
create table public.settings (
  id smallint primary key default 1 check (id = 1),
  monthly_revenue_goal_cents integer not null default 0 check (monthly_revenue_goal_cents >= 0),
  updated_at timestamptz not null default now()
);

insert into public.settings default values;

-- ---------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger companies_touch before update on public.companies
  for each row execute function public.touch_updated_at();
create trigger projects_touch before update on public.projects
  for each row execute function public.touch_updated_at();
create trigger settings_touch before update on public.settings
  for each row execute function public.touch_updated_at();

-- Track when a lead becomes a customer; this drives the "new customers" KPI.
create or replace function public.companies_customer_since()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'customer' then
    if tg_op = 'INSERT' or old.status <> 'customer' then
      new.customer_since := coalesce(new.customer_since, public.local_today());
    end if;
  elsif new.status = 'lead' then
    -- Moving back to lead is treated as a correction.
    new.customer_since := null;
  end if;
  -- Inactive companies cannot be in focus.
  if new.status = 'inactive' then
    new.is_focus := false;
  end if;
  return new;
end;
$$;

create trigger companies_customer_since before insert or update on public.companies
  for each row execute function public.companies_customer_since();

create or replace function public.projects_status_rules()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'done' then
    new.is_focus := false;
  end if;
  return new;
end;
$$;

create trigger projects_status_rules before insert or update on public.projects
  for each row execute function public.projects_status_rules();

-- Focus limit: at most 3 focus items (companies + projects) per person.
create or replace function public.enforce_focus_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  focus_count integer;
begin
  if not new.is_focus then
    return new;
  end if;
  if new.owner_id is null then
    raise exception 'Fokus braucht eine verantwortliche Person.'
      using errcode = 'P0001', hint = 'focus_owner_required';
  end if;

  select
    (select count(*) from public.companies c
      where c.is_focus and c.owner_id = new.owner_id
        and not (tg_table_name = 'companies' and c.id = new.id))
    +
    (select count(*) from public.projects p
      where p.is_focus and p.owner_id = new.owner_id
        and not (tg_table_name = 'projects' and p.id = new.id))
  into focus_count;

  if focus_count >= 3 then
    raise exception 'Maximal 3 Fokus-Einträge pro Person. Nimm erst einen anderen aus dem Fokus.'
      using errcode = 'P0001', hint = 'focus_limit';
  end if;
  return new;
end;
$$;

-- "zz_" prefix: runs after the status triggers above (alphabetical order).
create trigger zz_companies_focus_limit before insert or update on public.companies
  for each row execute function public.enforce_focus_limit();
create trigger zz_projects_focus_limit before insert or update on public.projects
  for each row execute function public.enforce_focus_limit();

-- ---------------------------------------------------------------------------
-- Row level security: members only
-- ---------------------------------------------------------------------------
alter table public.members enable row level security;
alter table public.companies enable row level security;
alter table public.projects enable row level security;
alter table public.payments enable row level security;
alter table public.settings enable row level security;

create policy "members can read members" on public.members
  for select to authenticated using (public.is_member());

create policy "members manage companies" on public.companies
  for all to authenticated using (public.is_member()) with check (public.is_member());

create policy "members manage projects" on public.projects
  for all to authenticated using (public.is_member()) with check (public.is_member());

create policy "members manage payments" on public.payments
  for all to authenticated using (public.is_member()) with check (public.is_member());

create policy "members read settings" on public.settings
  for select to authenticated using (public.is_member());

create policy "members update settings" on public.settings
  for update to authenticated using (public.is_member()) with check (public.is_member());
