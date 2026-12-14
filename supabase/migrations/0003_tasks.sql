-- Simple to-do list. A task optionally belongs to a project and a person.
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) > 0),
  -- Deleting a project keeps its tasks; they move to "Ohne Projekt".
  project_id uuid references public.projects (id) on delete set null,
  owner_id uuid references public.members (id) on delete set null,
  due_on date,
  done_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index tasks_project_idx on public.tasks (project_id);
create index tasks_open_due_idx on public.tasks (due_on) where done_at is null;
create index tasks_done_at_idx on public.tasks (done_at) where done_at is not null;

create trigger tasks_touch before update on public.tasks
  for each row execute function public.touch_updated_at();

alter table public.tasks enable row level security;

create policy "members manage tasks" on public.tasks
  for all to authenticated using (public.is_member()) with check (public.is_member());
