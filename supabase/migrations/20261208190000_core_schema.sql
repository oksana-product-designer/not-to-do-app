-- Core schema for the MVP (architecture.md sections 4 and 5).
-- Six tables, each one locked by row level security: a user reads and
-- writes only their own rows. Presets in `activities` are read only.

-- Shared helper: keeps `updated_at` current on every update.
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-------------------------------------------------------------------------------
-- profiles: one row per user, created by a trigger on sign up.
-------------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  avatar_path text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  last_active_at timestamptz,
  onboarded_at timestamptz
);

alter table public.profiles enable row level security;

-- Users may read their own profile and change only name and avatar_path.
-- role, onboarded_at and last_active_at change only through functions.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (name, avatar_path) on public.profiles to authenticated;

create policy "profiles: read own" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

create policy "profiles: update own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Creates the profile row when someone signs up. The name comes from the
-- sign up form (user metadata), else the part of the email before the @.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    left(
      coalesce(
        nullif(btrim(new.raw_user_meta_data ->> 'name'), ''),
        nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
        'Avoider'
      ),
      60
    )
  );
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-------------------------------------------------------------------------------
-- projects
-------------------------------------------------------------------------------
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  -- Lets not_to_dos point at a project of the same user only.
  unique (id, user_id)
);

create unique index projects_user_name_key on public.projects (user_id, lower(btrim(name)));

-------------------------------------------------------------------------------
-- activities: Instead activities. user_id is empty for the 30 presets.
-------------------------------------------------------------------------------
create table public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 40),
  emoji text not null check (char_length(emoji) between 1 and 16),
  created_at timestamptz not null default now()
);

create unique index activities_user_name_key on public.activities (user_id, lower(btrim(name)))
  where user_id is not null;
create unique index activities_preset_name_key on public.activities (lower(btrim(name)))
  where user_id is null;

-- Names are unique per user, presets included (PRD I2).
create function public.check_activity_name()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.user_id is not null and exists (
    select 1 from public.activities a
    where a.id <> new.id
      and lower(btrim(a.name)) = lower(btrim(new.name))
      and (a.user_id is null or a.user_id = new.user_id)
  ) then
    raise exception 'An Instead activity with this name already exists'
      using errcode = 'unique_violation';
  end if;
  return new;
end;
$$;

create trigger activities_check_name
  before insert or update of name, user_id on public.activities
  for each row execute function public.check_activity_name();

-------------------------------------------------------------------------------
-- not_to_dos
-------------------------------------------------------------------------------
create table public.not_to_dos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  project_id uuid,
  activity_id uuid not null references public.activities (id) on delete no action,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  when_at timestamptz,
  estimate_minutes integer check (estimate_minutes > 0),
  status text not null default 'planning' check (status in ('planning', 'active', 'avoided')),
  archived_at timestamptz,
  archived_with_project boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  -- Same user's project only. Deleting the project empties project_id
  -- and keeps user_id (PRD section 6: "No project").
  foreign key (project_id, user_id) references public.projects (id, user_id)
    on delete set null (project_id)
);

create index not_to_dos_user_idx on public.not_to_dos (user_id, created_at desc);
create index not_to_dos_project_idx on public.not_to_dos (project_id);
create index not_to_dos_activity_idx on public.not_to_dos (activity_id);

create trigger not_to_dos_updated_at
  before update on public.not_to_dos
  for each row execute function public.set_updated_at();

-- The Instead activity must be a preset or one of the same user's own.
create function public.check_not_to_do_activity()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.activities a
    where a.id = new.activity_id
      and (a.user_id is null or a.user_id = new.user_id)
  ) then
    raise exception 'Instead activity not found'
      using errcode = 'foreign_key_violation';
  end if;
  return new;
end;
$$;

create trigger not_to_dos_check_activity
  before insert or update of activity_id, user_id on public.not_to_dos
  for each row execute function public.check_not_to_do_activity();

-------------------------------------------------------------------------------
-- sessions: tracking sessions. ended_at is empty while running.
-------------------------------------------------------------------------------
create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  not_to_do_id uuid not null,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  auto_stopped boolean not null default false,
  auto_stop_seen boolean not null default false,
  check (ended_at is null or ended_at >= started_at),
  foreign key (not_to_do_id, user_id) references public.not_to_dos (id, user_id)
    on delete cascade
);

-- At most one running session per user, even if two tabs click at once.
create unique index sessions_one_running_per_user on public.sessions (user_id)
  where ended_at is null;
create index sessions_not_to_do_idx on public.sessions (not_to_do_id);
create index sessions_user_started_idx on public.sessions (user_id, started_at);

-------------------------------------------------------------------------------
-- time_adjustments: manual corrections (PRD T5).
-------------------------------------------------------------------------------
create table public.time_adjustments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  not_to_do_id uuid not null,
  minutes integer not null check (minutes <> 0),
  effective_on date not null,
  created_at timestamptz not null default now(),
  foreign key (not_to_do_id, user_id) references public.not_to_dos (id, user_id)
    on delete cascade
);

create index time_adjustments_not_to_do_idx on public.time_adjustments (not_to_do_id);
create index time_adjustments_user_day_idx on public.time_adjustments (user_id, effective_on);

-------------------------------------------------------------------------------
-- Access: signed-in users only, own rows only.
-------------------------------------------------------------------------------
alter table public.projects enable row level security;
alter table public.activities enable row level security;
alter table public.not_to_dos enable row level security;
alter table public.sessions enable row level security;
alter table public.time_adjustments enable row level security;

revoke all on public.projects, public.activities, public.not_to_dos,
  public.sessions, public.time_adjustments from anon, authenticated;
grant select, insert, update, delete on public.projects, public.activities,
  public.not_to_dos, public.sessions, public.time_adjustments to authenticated;

create policy "projects: own rows" on public.projects
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "activities: read presets and own" on public.activities
  for select to authenticated
  using (user_id is null or user_id = (select auth.uid()));
create policy "activities: insert own" on public.activities
  for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "activities: update own" on public.activities
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "activities: delete own" on public.activities
  for delete to authenticated
  using (user_id = (select auth.uid()));

create policy "not_to_dos: own rows" on public.not_to_dos
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "sessions: own rows" on public.sessions
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "time_adjustments: own rows" on public.time_adjustments
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-------------------------------------------------------------------------------
-- last_active_at: written by triggers, at most once an hour per user.
-- The browser never writes it, so this runs with owner rights.
-------------------------------------------------------------------------------
create function public.touch_last_active()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles
  set last_active_at = now()
  where id = new.user_id
    and (last_active_at is null or last_active_at < now() - interval '1 hour');
  return null;
end;
$$;

revoke execute on function public.touch_last_active() from public, anon, authenticated;

create trigger not_to_dos_touch_last_active
  after insert or update on public.not_to_dos
  for each row execute function public.touch_last_active();
create trigger sessions_touch_last_active
  after insert or update on public.sessions
  for each row execute function public.touch_last_active();
create trigger time_adjustments_touch_last_active
  after insert or update on public.time_adjustments
  for each row execute function public.touch_last_active();
