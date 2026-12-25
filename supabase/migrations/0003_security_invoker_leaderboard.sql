-- Replace SECURITY DEFINER leaderboard RPC with a sanitized public snapshot table
-- maintained by private triggers, so public.get_leaderboard runs as SECURITY INVOKER.

create table if not exists public.leaderboard_entries (
  user_id uuid not null references public.profiles(id) on delete cascade,
  category_id text not null references public.categories(id) on delete cascade,
  display_name text not null,
  best_score integer not null check (best_score >= 0),
  total integer not null check (total > 0 and best_score <= total),
  best_percentage numeric(5,2) not null,
  best_time_sec integer not null check (best_time_sec >= 0),
  completed_at timestamptz not null,
  is_public boolean not null default true,
  primary key (user_id, category_id)
);

create index if not exists idx_leaderboard_public_rank
  on public.leaderboard_entries (category_id, best_percentage desc, best_time_sec asc)
  where is_public = true;

revoke all on public.leaderboard_entries from public, anon, authenticated;
-- Expose only non-identifying columns to anon/authenticated
grant select (category_id, display_name, best_score, total, best_percentage, best_time_sec, completed_at, is_public)
  on public.leaderboard_entries to anon, authenticated;

alter table public.leaderboard_entries enable row level security;

create policy "leaderboard_select_public"
  on public.leaderboard_entries for select
  to anon, authenticated
  using (is_public = true);

-- Helper in private schema to recompute a single user + category row
create or replace function private.refresh_leaderboard_entry(p_user_id uuid, p_category_id text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_display_name text;
  v_is_public boolean;
  v_best record;
begin
  select display_name, show_on_leaderboard
    into v_display_name, v_is_public
  from public.profiles
  where id = p_user_id;

  if not found then
    delete from public.leaderboard_entries
    where user_id = p_user_id and category_id = p_category_id;
    return;
  end if;

  select qa.score, qa.total, qa.percentage, qa.time_taken_sec, qa.completed_at
    into v_best
  from public.quiz_attempts qa
  where qa.user_id = p_user_id and qa.category_id = p_category_id
  order by qa.percentage desc, qa.time_taken_sec asc, qa.completed_at asc
  limit 1;

  if not found then
    delete from public.leaderboard_entries
    where user_id = p_user_id and category_id = p_category_id;
    return;
  end if;

  insert into public.leaderboard_entries (
    user_id, category_id, display_name, best_score, total,
    best_percentage, best_time_sec, completed_at, is_public
  )
  values (
    p_user_id, p_category_id, v_display_name, v_best.score, v_best.total,
    v_best.percentage, v_best.time_taken_sec, v_best.completed_at, v_is_public
  )
  on conflict (user_id, category_id) do update set
    display_name = excluded.display_name,
    best_score = excluded.best_score,
    total = excluded.total,
    best_percentage = excluded.best_percentage,
    best_time_sec = excluded.best_time_sec,
    completed_at = excluded.completed_at,
    is_public = excluded.is_public;
end;
$$;

revoke all on function private.refresh_leaderboard_entry(uuid, text) from public;

create or replace function private.trg_sync_leaderboard_from_attempt()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    perform private.refresh_leaderboard_entry(old.user_id, old.category_id);
    return old;
  end if;
  perform private.refresh_leaderboard_entry(new.user_id, new.category_id);
  return new;
end;
$$;

revoke all on function private.trg_sync_leaderboard_from_attempt() from public;

create or replace function private.trg_sync_leaderboard_from_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.display_name is distinct from old.display_name
     or new.show_on_leaderboard is distinct from old.show_on_leaderboard then
    update public.leaderboard_entries
    set display_name = new.display_name,
        is_public = new.show_on_leaderboard
    where user_id = new.id;
  end if;
  return new;
end;
$$;

revoke all on function private.trg_sync_leaderboard_from_profile() from public;

drop trigger if exists trg_quiz_attempts_sync_leaderboard on public.quiz_attempts;
create trigger trg_quiz_attempts_sync_leaderboard
  after insert or update or delete on public.quiz_attempts
  for each row execute function private.trg_sync_leaderboard_from_attempt();

drop trigger if exists trg_profiles_sync_leaderboard on public.profiles;
create trigger trg_profiles_sync_leaderboard
  after update on public.profiles
  for each row execute function private.trg_sync_leaderboard_from_profile();

-- Replace RPC with SECURITY INVOKER querying only public sanitized columns
create or replace function public.get_leaderboard(
  p_category_id text default null,
  p_limit integer default 20
)
returns table (
  display_name text,
  category_id text,
  best_score integer,
  total integer,
  best_percentage numeric(5,2),
  best_time_sec integer,
  completed_at timestamptz
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    le.display_name,
    le.category_id,
    le.best_score,
    le.total,
    le.best_percentage,
    le.best_time_sec,
    le.completed_at
  from public.leaderboard_entries le
  where le.is_public = true
    and (p_category_id is null or le.category_id = p_category_id)
  order by le.best_percentage desc, le.best_time_sec asc, le.completed_at asc
  limit least(greatest(coalesce(p_limit, 20), 1), 50);
$$;

revoke all on function public.get_leaderboard(text, integer) from public;
grant execute on function public.get_leaderboard(text, integer) to anon, authenticated;
