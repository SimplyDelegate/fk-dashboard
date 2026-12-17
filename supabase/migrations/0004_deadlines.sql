-- Important dates the team must keep (Termine). Unlike tasks, a date is required.
create table public.deadlines (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) > 0),
  due_on date not null,
  -- Optional time of day; null means "all day / by end of day".
  due_time time,
  owner_id uuid references public.members (id) on delete set null,
  done_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index deadlines_open_due_idx on public.deadlines (due_on, due_time) where done_at is null;

create trigger deadlines_touch before update on public.deadlines
  for each row execute function public.touch_updated_at();

alter table public.deadlines enable row level security;

create policy "members manage deadlines" on public.deadlines
  for all to authenticated using (public.is_member()) with check (public.is_member());
