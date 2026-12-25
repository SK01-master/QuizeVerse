-- QuizVerse Initial Schema & Least-Privilege RLS Policies
-- Postgres 17 / Supabase

-- ---------------------------------------------------------------------------
-- 1. Private helper schema (not exposed via Data API)
-- ---------------------------------------------------------------------------
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- Generic updated_at trigger function
create or replace function private.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 2. Tables
-- ---------------------------------------------------------------------------

-- User profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) between 1 and 80),
  role text not null default 'user' check (role in ('user', 'admin')),
  avatar_url text check (avatar_url is null or char_length(avatar_url) <= 500),
  show_on_leaderboard boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Quiz categories
create table if not exists public.categories (
  id text primary key check (id ~ '^[a-z0-9-]+$' and char_length(id) <= 40),
  name text not null check (char_length(trim(name)) between 1 and 60),
  short_label text not null check (char_length(trim(short_label)) between 1 and 60),
  tagline text not null check (char_length(trim(tagline)) between 1 and 120),
  description text not null check (char_length(trim(description)) between 1 and 400),
  accent_hex text not null check (accent_hex ~ '^#[0-9A-Fa-f]{6}$'),
  secondary_hex text not null check (secondary_hex ~ '^#[0-9A-Fa-f]{6}$'),
  gradient_class text not null,
  mood_colors jsonb not null default '{}'::jsonb,
  topics text[] not null default '{}',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Quiz questions (single source of truth for QuizVerse)
create table if not exists public.questions (
  id text primary key check (char_length(trim(id)) between 1 and 64),
  category_id text not null references public.categories(id) on delete restrict,
  topic text not null check (char_length(trim(topic)) between 1 and 80),
  difficulty text not null default 'Medium' check (difficulty in ('Easy', 'Medium', 'Hard')),
  question text not null check (char_length(trim(question)) between 1 and 1000),
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) = 4),
  correct_index smallint not null check (correct_index between 0 and 3),
  explanation text not null check (char_length(trim(explanation)) between 1 and 1200),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Quiz attempts (signed-in users; guests stay in localStorage)
create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  category_id text not null references public.categories(id) on delete restrict,
  score integer not null check (score >= 0),
  total integer not null check (total > 0 and score <= total),
  percentage numeric(5,2) generated always as (round((score::numeric / total::numeric) * 100, 2)) stored,
  performance_label text not null check (performance_label in ('Beginner', 'Intermediate', 'Expert')),
  time_taken_sec integer not null default 0 check (time_taken_sec >= 0),
  completed_at timestamptz not null default now()
);

-- Normalized per-question answers for each attempt
create table if not exists public.quiz_attempt_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.quiz_attempts(id) on delete cascade,
  question_id text references public.questions(id) on delete set null,
  question_text text not null,
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) = 4),
  selected_index smallint check (selected_index is null or selected_index between 0 and 3),
  correct_index smallint not null check (correct_index between 0 and 3),
  is_correct boolean not null,
  explanation text not null,
  time_spent_sec integer not null default 0 check (time_spent_sec >= 0),
  timed_out boolean not null default false
);

-- Feedback submissions (persists alongside EmailJS)
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  attempt_id uuid references public.quiz_attempts(id) on delete set null,
  name text check (name is null or char_length(name) <= 80),
  email text check (email is null or char_length(email) <= 120),
  rating smallint not null check (rating between 1 and 5),
  comments text check (comments is null or char_length(comments) <= 1000),
  category_id text not null default 'general' check (char_length(category_id) <= 40),
  score_snapshot text check (score_snapshot is null or char_length(score_snapshot) <= 32),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 3. Indexes (all foreign keys + hot query paths)
-- ---------------------------------------------------------------------------
create index if not exists idx_questions_category_active
  on public.questions (category_id, is_active);

create index if not exists idx_quiz_attempts_user_completed
  on public.quiz_attempts (user_id, completed_at desc);

create index if not exists idx_quiz_attempts_user_category
  on public.quiz_attempts (user_id, category_id);

create index if not exists idx_quiz_attempts_category_score
  on public.quiz_attempts (category_id, percentage desc, time_taken_sec asc);

create index if not exists idx_attempt_answers_attempt_id
  on public.quiz_attempt_answers (attempt_id);

create index if not exists idx_attempt_answers_question_id
  on public.quiz_attempt_answers (question_id);

create index if not exists idx_feedback_user_id
  on public.feedback (user_id);

create index if not exists idx_feedback_attempt_id
  on public.feedback (attempt_id);

create index if not exists idx_feedback_created_at
  on public.feedback (created_at desc);

-- ---------------------------------------------------------------------------
-- 4. Functions & Triggers
-- ---------------------------------------------------------------------------

-- Admin role check helper (reads trusted public.profiles.role, never user_metadata)
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

-- Auto-create profile row on signup with forced role = 'user'
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  raw_name text;
begin
  raw_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Learner'
  );

  insert into public.profiles (id, display_name, role)
  values (new.id, left(raw_name, 80), 'user')
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function private.handle_new_user() from public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Prevent users from self-elevating their role via API UPDATE
create or replace function private.prevent_role_self_elevation()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.role is distinct from old.role then
    if current_setting('role', true) in ('anon', 'authenticated') then
      raise exception 'Permission denied: cannot modify account role.'
        using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

drop trigger if exists trg_profiles_prevent_role_change on public.profiles;
create trigger trg_profiles_prevent_role_change
  before update on public.profiles
  for each row execute function private.prevent_role_self_elevation();

drop trigger if exists trg_questions_updated_at on public.questions;
create trigger trg_questions_updated_at
  before update on public.questions
  for each row execute function private.set_updated_at();

-- Safe public leaderboard RPC (exposes zero emails, user IDs, or private data)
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
security definer
set search_path = ''
as $$
  with ranked as (
    select
      p.display_name,
      qa.category_id,
      qa.score as best_score,
      qa.total,
      qa.percentage as best_percentage,
      qa.time_taken_sec as best_time_sec,
      qa.completed_at,
      row_number() over (
        partition by qa.user_id, qa.category_id
        order by qa.percentage desc, qa.time_taken_sec asc, qa.completed_at asc
      ) as rn
    from public.quiz_attempts qa
    join public.profiles p on p.id = qa.user_id
    where p.show_on_leaderboard = true
      and (p_category_id is null or qa.category_id = p_category_id)
  )
  select
    r.display_name,
    r.category_id,
    r.best_score,
    r.total,
    r.best_percentage,
    r.best_time_sec,
    r.completed_at
  from ranked r
  where r.rn = 1
  order by r.best_percentage desc, r.best_time_sec asc, r.completed_at asc
  limit least(greatest(coalesce(p_limit, 20), 1), 50);
$$;

revoke all on function public.get_leaderboard(text, integer) from public;
grant execute on function public.get_leaderboard(text, integer) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 5. Grants & Row Level Security
-- ---------------------------------------------------------------------------
revoke all on public.profiles from public, anon, authenticated;
revoke all on public.categories from public, anon, authenticated;
revoke all on public.questions from public, anon, authenticated;
revoke all on public.quiz_attempts from public, anon, authenticated;
revoke all on public.quiz_attempt_answers from public, anon, authenticated;
revoke all on public.feedback from public, anon, authenticated;

grant select, update on public.profiles to authenticated;
grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;
grant select on public.questions to anon, authenticated;
grant insert, update, delete on public.questions to authenticated;
grant select, insert, delete on public.quiz_attempts to authenticated;
grant select, insert on public.quiz_attempt_answers to authenticated;
grant insert on public.feedback to anon, authenticated;
grant select, delete on public.feedback to authenticated;

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.questions enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.quiz_attempt_answers enable row level security;
alter table public.feedback enable row level security;

-- profiles policies
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- categories policies
create policy "categories_select_anon_active"
  on public.categories for select
  to anon
  using (is_active = true);

create policy "categories_select_auth_active_or_admin"
  on public.categories for select
  to authenticated
  using (is_active = true or (select private.is_admin()));

create policy "categories_admin_insert"
  on public.categories for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "categories_admin_update"
  on public.categories for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "categories_admin_delete"
  on public.categories for delete
  to authenticated
  using ((select private.is_admin()));

-- questions policies
create policy "questions_select_anon_active"
  on public.questions for select
  to anon
  using (is_active = true);

create policy "questions_select_auth_active_or_admin"
  on public.questions for select
  to authenticated
  using (is_active = true or (select private.is_admin()));

create policy "questions_admin_insert"
  on public.questions for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "questions_admin_update"
  on public.questions for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "questions_admin_delete"
  on public.questions for delete
  to authenticated
  using ((select private.is_admin()));

-- quiz_attempts policies
create policy "attempts_select_own_or_admin"
  on public.quiz_attempts for select
  to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));

create policy "attempts_insert_own"
  on public.quiz_attempts for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy "attempts_delete_own"
  on public.quiz_attempts for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- quiz_attempt_answers policies
create policy "attempt_answers_select_own_or_admin"
  on public.quiz_attempt_answers for select
  to authenticated
  using (
    exists (
      select 1
      from public.quiz_attempts qa
      where qa.id = attempt_id
        and (qa.user_id = (select auth.uid()) or (select private.is_admin()))
    )
  );

create policy "attempt_answers_insert_own"
  on public.quiz_attempt_answers for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.quiz_attempts qa
      where qa.id = attempt_id
        and qa.user_id = (select auth.uid())
    )
  );

-- feedback policies
create policy "feedback_insert_anon_guest"
  on public.feedback for insert
  to anon
  with check (user_id is null and attempt_id is null);

create policy "feedback_insert_authenticated"
  on public.feedback for insert
  to authenticated
  with check (
    (user_id is null or user_id = (select auth.uid()))
    and (
      attempt_id is null
      or exists (
        select 1 from public.quiz_attempts qa
        where qa.id = attempt_id and qa.user_id = (select auth.uid())
      )
    )
  );

create policy "feedback_select_own_or_admin"
  on public.feedback for select
  to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));

create policy "feedback_admin_delete"
  on public.feedback for delete
  to authenticated
  using ((select private.is_admin()));
