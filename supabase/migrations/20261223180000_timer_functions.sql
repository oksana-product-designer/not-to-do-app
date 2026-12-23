-- Timer functions (PRD T1 to T4, architecture.md 6.3). Only adds functions.
-- All run with the caller's rights, so row level security applies inside them.
-- Each returns the server's clock, so the app can correct a wrong computer clock.

-- The running timer, or no row. Read when the app opens or regains focus.
create function public.running_timer()
returns table (not_to_do_id uuid, title text, started_at timestamptz, server_now timestamptz)
language sql
stable
security invoker
set search_path = ''
as $$
  select s.not_to_do_id, n.title, s.started_at, clock_timestamp()
  from public.sessions s
  join public.not_to_dos n on n.id = s.not_to_do_id
  where s.user_id = (select auth.uid()) and s.ended_at is null;
$$;

-- Starts a timer. Ends and saves the running one first (T1). Starting the
-- not-to-do that already runs changes nothing.
create function public.start_timer(p_not_to_do_id uuid)
returns table (not_to_do_id uuid, title text, started_at timestamptz, server_now timestamptz)
language plpgsql
security invoker
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_user uuid := auth.uid();
  v_now timestamptz;
begin
  -- One timer call at a time per user, so two tabs can't collide.
  perform pg_advisory_xact_lock(hashtextextended('timer:' || v_user::text, 0));
  -- Read after the lock: now() would be the time this call began waiting.
  v_now := clock_timestamp();

  if not exists (
    select 1 from public.not_to_dos n
    where n.id = p_not_to_do_id and n.user_id = v_user and n.archived_at is null
  ) then
    raise exception 'Not-to-do not found' using errcode = 'no_data_found';
  end if;

  -- A session never saves more than 12 hours (T6).
  update public.sessions s
  set ended_at = least(v_now, s.started_at + interval '12 hours')
  where s.user_id = v_user and s.ended_at is null and s.not_to_do_id <> p_not_to_do_id;

  if not exists (select 1 from public.sessions s where s.user_id = v_user and s.ended_at is null) then
    insert into public.sessions (user_id, not_to_do_id, started_at)
    values (v_user, p_not_to_do_id, v_now);
  end if;

  update public.not_to_dos n
  set status = 'active'
  where n.id = p_not_to_do_id and n.user_id = v_user and n.status = 'planning';

  return query select * from public.running_timer();
end;
$$;

-- Stops the timer of one not-to-do and saves its session (T2). Takes the id so
-- a stale tab can't stop a timer started since on another device.
-- Returns when the session ended, or no row if that timer wasn't running.
create function public.stop_timer(p_not_to_do_id uuid)
returns table (ended_at timestamptz)
language plpgsql
security invoker
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_user uuid := auth.uid();
begin
  perform pg_advisory_xact_lock(hashtextextended('timer:' || v_user::text, 0));
  return query
    update public.sessions s
    set ended_at = least(clock_timestamp(), s.started_at + interval '12 hours')
    where s.user_id = v_user and s.not_to_do_id = p_not_to_do_id and s.ended_at is null
    returning s.ended_at;
end;
$$;

revoke execute on function public.running_timer(), public.start_timer(uuid), public.stop_timer(uuid)
  from public, anon;
grant execute on function public.running_timer(), public.start_timer(uuid), public.stop_timer(uuid)
  to authenticated;
