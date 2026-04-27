-- ============================================================
-- MindMate — Supabase Schema + RLS
-- Run this entire file in the Supabase SQL editor (once).
-- ============================================================


-- ── 1. profiles ─────────────────────────────────────────────
-- Mirror of auth.users; auto-created on signup via trigger below.

create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at   timestamptz default now() not null,
  updated_at   timestamptz default now() not null
);

-- Auto-create a profile row whenever a new user signs up.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- ── 2. mood_checkins ────────────────────────────────────────
-- One row per check-in from checkin.tsx.

create table if not exists public.mood_checkins (
  id         uuid default gen_random_uuid() primary key,
  user_id    uuid references auth.users(id) on delete cascade not null,
  mood       smallint not null check (mood between 1 and 5),
  energy     smallint not null check (energy between 1 and 10),
  note       text default '' not null,
  tags       text[] default '{}' not null,
  created_at timestamptz default now() not null
);

create index if not exists mood_checkins_user_id_idx    on public.mood_checkins (user_id);
create index if not exists mood_checkins_created_at_idx on public.mood_checkins (created_at desc);


-- ── 3. journal_entries ──────────────────────────────────────
-- One row per journal entry from journal.tsx.

create table if not exists public.journal_entries (
  id         uuid default gen_random_uuid() primary key,
  user_id    uuid references auth.users(id) on delete cascade not null,
  title      text default '' not null,
  content    text default '' not null,
  mood       smallint not null check (mood between 1 and 5),
  tags       text[] default '{}' not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

create index if not exists journal_entries_user_id_idx    on public.journal_entries (user_id);
create index if not exists journal_entries_created_at_idx on public.journal_entries (created_at desc);


-- ── 4. chat_messages ────────────────────────────────────────
-- Persisted chat history from chat.tsx (currently local-only).

create table if not exists public.chat_messages (
  id         uuid default gen_random_uuid() primary key,
  user_id    uuid references auth.users(id) on delete cascade not null,
  role       text not null check (role in ('user', 'assistant')),
  content    text not null,
  created_at timestamptz default now() not null
);

create index if not exists chat_messages_user_id_idx    on public.chat_messages (user_id);
create index if not exists chat_messages_created_at_idx on public.chat_messages (created_at desc);


-- ── updated_at trigger ──────────────────────────────────────
-- Keeps updated_at accurate on profiles and journal_entries.

create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.handle_updated_at();

drop trigger if exists journal_entries_updated_at on public.journal_entries;
create trigger journal_entries_updated_at
  before update on public.journal_entries
  for each row execute procedure public.handle_updated_at();


-- ── Row Level Security ──────────────────────────────────────

alter table public.profiles       enable row level security;
alter table public.mood_checkins  enable row level security;
alter table public.journal_entries enable row level security;
alter table public.chat_messages  enable row level security;

-- profiles: users can read and update only their own row.
-- INSERT is handled by the trigger (security definer), so no INSERT policy needed.
create policy "profiles: own select"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles: own update"
  on public.profiles for update
  using (auth.uid() = id);

-- mood_checkins: full CRUD on own rows only.
create policy "mood_checkins: own select"
  on public.mood_checkins for select
  using (auth.uid() = user_id);

create policy "mood_checkins: own insert"
  on public.mood_checkins for insert
  with check (auth.uid() = user_id);

create policy "mood_checkins: own update"
  on public.mood_checkins for update
  using (auth.uid() = user_id);

create policy "mood_checkins: own delete"
  on public.mood_checkins for delete
  using (auth.uid() = user_id);

-- journal_entries: full CRUD on own rows only.
create policy "journal_entries: own select"
  on public.journal_entries for select
  using (auth.uid() = user_id);

create policy "journal_entries: own insert"
  on public.journal_entries for insert
  with check (auth.uid() = user_id);

create policy "journal_entries: own update"
  on public.journal_entries for update
  using (auth.uid() = user_id);

create policy "journal_entries: own delete"
  on public.journal_entries for delete
  using (auth.uid() = user_id);

-- chat_messages: users can read, insert, and delete their own messages.
-- No UPDATE — messages are immutable once sent.
create policy "chat_messages: own select"
  on public.chat_messages for select
  using (auth.uid() = user_id);

create policy "chat_messages: own insert"
  on public.chat_messages for insert
  with check (auth.uid() = user_id);

create policy "chat_messages: own delete"
  on public.chat_messages for delete
  using (auth.uid() = user_id);
