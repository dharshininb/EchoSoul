-- =============================================================================
-- EchoSoul — Complete PostgreSQL Schema with Row Level Security (RLS)
-- Apply via Supabase CLI or SQL Editor in your Supabase project dashboard.
-- Every user-owned table strictly enforces auth.uid() = user_id.
-- =============================================================================

create extension if not exists "pgcrypto";

-- Helper trigger function for updated_at timestamps
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 1. profiles
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text not null default 'Beautiful Soul',
  avatar_url text,
  avatar_emoji text default '🌸',
  bio text default '',
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users can delete their own profile"
  on public.profiles for delete
  using (auth.uid() = id);

-- -----------------------------------------------------------------------------
-- 2. user_preferences
-- -----------------------------------------------------------------------------
create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  brought_here_reasons text[] not null default '{}',
  lumi_style text not null default 'soft'
    check (lumi_style in ('soft', 'friendly', 'thoughtful', 'encouraging')),
  default_lumi_mode text not null default 'listening'
    check (default_lumi_mode in ('listening', 'comfort', 'reflection', 'motivation', 'self-discovery', 'let-it-out')),
  theme_accent text not null default 'peach'
    check (theme_accent in ('peach', 'lavender', 'mint', 'rose')),
  rainy_day_mode boolean not null default false,
  ai_memory_enabled boolean not null default true,
  ai_journal_analysis_consent boolean not null default false,
  journal_private_by_default boolean not null default true,
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger user_preferences_updated_at
  before update on public.user_preferences
  for each row execute function public.handle_updated_at();

alter table public.user_preferences enable row level security;

create policy "Users manage their own preferences"
  on public.user_preferences for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 3. emotion_tags (catalog of selectable emotions + optional user tags)
-- -----------------------------------------------------------------------------
create table if not exists public.emotion_tags (
  id text primary key,
  label text not null,
  emoji text not null,
  color_hex text not null,
  category text not null default 'core',
  is_system boolean not null default true,
  created_by uuid references auth.users(id) on delete cascade
);

alter table public.emotion_tags enable row level security;

create policy "Everyone can read system emotion tags or own custom tags"
  on public.emotion_tags for select
  using (is_system = true or auth.uid() = created_by);

create policy "Users can create custom emotion tags"
  on public.emotion_tags for insert
  with check (auth.uid() = created_by and is_system = false);

create policy "Users can delete own custom emotion tags"
  on public.emotion_tags for delete
  using (auth.uid() = created_by and is_system = false);

insert into public.emotion_tags (id, label, emoji, color_hex, category, is_system) values
  ('happy', 'Happy', '😊', '#FFD66B', 'uplifting', true),
  ('sad', 'Sad', '😔', '#A9DDF5', 'tender', true),
  ('loved', 'Loved', '🥰', '#F6B6C8', 'uplifting', true),
  ('anxious', 'Anxious', '😰', '#B9A7F5', 'heavy', true),
  ('angry', 'Angry', '😡', '#FF7F87', 'heavy', true),
  ('peaceful', 'Peaceful', '😌', '#A8E6CF', 'calm', true),
  ('lonely', 'Lonely', '🥺', '#E8DDF9', 'tender', true),
  ('exhausted', 'Exhausted', '😴', '#D6CFE2', 'heavy', true),
  ('overwhelmed', 'Overwhelmed', '🤯', '#FFB49A', 'heavy', true),
  ('numb', 'Numb', '😐', '#D8DEE6', 'tender', true),
  ('hopeful', 'Hopeful', '🌱', '#A8E6CF', 'uplifting', true),
  ('motivated', 'Motivated', '💪', '#FFB49A', 'uplifting', true),
  ('grateful', 'Grateful', '💗', '#F6B6C8', 'calm', true),
  ('confused', 'Confused', '😕', '#A9DDF5', 'tender', true),
  ('excited', 'Excited', '✨', '#FFD66B', 'uplifting', true)
on conflict (id) do nothing;

-- -----------------------------------------------------------------------------
-- 4. journal_entries
-- -----------------------------------------------------------------------------
create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Untitled reflection',
  content_html text not null default '',
  content_text text not null default '',
  emotions text[] not null default '{}',
  primary_mood text,
  prompt_used text,
  photo_urls text[] not null default '{}',
  is_private boolean not null default true,
  is_draft boolean not null default false,
  recorded_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_journal_entries_user_date
  on public.journal_entries (user_id, recorded_at desc);

create trigger journal_entries_updated_at
  before update on public.journal_entries
  for each row execute function public.handle_updated_at();

alter table public.journal_entries enable row level security;

create policy "Users manage their own journal entries"
  on public.journal_entries for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 5. mood_checkins
-- -----------------------------------------------------------------------------
create table if not exists public.mood_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  emotions text[] not null default '{}',
  intensity smallint not null default 5 check (intensity between 1 and 10),
  energy_level smallint check (energy_level between 1 and 10),
  sleep_quality smallint check (sleep_quality between 1 and 10),
  stress_level smallint check (stress_level between 1 and 10),
  social_connection smallint check (social_connection between 1 and 10),
  reason text default '',
  notes text default '',
  weather_metaphor text default 'peaceful'
    check (weather_metaphor in ('sunny', 'cloudy', 'rainy', 'stormy', 'rainbow', 'peaceful')),
  recorded_date date not null default current_date,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_mood_checkins_user_date
  on public.mood_checkins (user_id, recorded_date desc);

create trigger mood_checkins_updated_at
  before update on public.mood_checkins
  for each row execute function public.handle_updated_at();

alter table public.mood_checkins enable row level security;

create policy "Users manage their own mood checkins"
  on public.mood_checkins for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 6. conversations
-- -----------------------------------------------------------------------------
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'A gentle chat with Lumi',
  mode text not null default 'listening'
    check (mode in ('listening', 'comfort', 'reflection', 'motivation', 'self-discovery', 'let-it-out')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_conversations_user_updated
  on public.conversations (user_id, updated_at desc);

create trigger conversations_updated_at
  before update on public.conversations
  for each row execute function public.handle_updated_at();

alter table public.conversations enable row level security;

create policy "Users manage their own conversations"
  on public.conversations for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 7. messages
-- -----------------------------------------------------------------------------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  mode text,
  source_provider text default 'demo',
  is_safety_message boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_messages_conversation_created
  on public.messages (conversation_id, created_at asc);

alter table public.messages enable row level security;

create policy "Users manage their own messages"
  on public.messages for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 8. affirmations
-- -----------------------------------------------------------------------------
create table if not exists public.affirmations (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  theme text not null default 'gentle',
  is_system boolean not null default true,
  user_id uuid references auth.users(id) on delete cascade,
  is_favorite boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.affirmations enable row level security;

create policy "Users read system affirmations or own affirmations"
  on public.affirmations for select
  using (is_system = true or auth.uid() = user_id);

create policy "Users manage own affirmations"
  on public.affirmations for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id and is_system = false);

insert into public.affirmations (text, theme, is_system) values
  ('You are allowed to grow at your own pace.', 'growth', true),
  ('Your feelings deserve to be heard.', 'validation', true),
  ('Small progress is still progress.', 'encouragement', true),
  ('You don''t need to have everything figured out today.', 'peace', true),
  ('Rest is not something you have to earn.', 'calm', true),
  ('Even on cloudy days, you are still blooming inside.', 'hope', true),
  ('You are worthy of the same kindness you give to others.', 'self-love', true),
  ('Feeling deeply is a quiet kind of strength.', 'validation', true),
  ('It is okay to take life one gentle breath at a time.', 'calm', true),
  ('Your story is still unfolding in soft, surprising ways.', 'hope', true),
  ('You survived every difficult day that led you here.', 'encouragement', true),
  ('There is room here for every version of how you feel today.', 'validation', true)
on conflict do nothing;

-- -----------------------------------------------------------------------------
-- 9. selfcare_activities
-- -----------------------------------------------------------------------------
create table if not exists public.selfcare_activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_type text not null,
  title text not null,
  notes text default '',
  heart_need text,
  duration_seconds integer default 60,
  completed_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_selfcare_user_date
  on public.selfcare_activities (user_id, completed_at desc);

alter table public.selfcare_activities enable row level security;

create policy "Users manage their own selfcare activities"
  on public.selfcare_activities for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 10. personal_memories (Little Joy Collection, Unsent Box, Safe Space)
-- -----------------------------------------------------------------------------
create table if not exists public.personal_memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  collection text not null default 'joy'
    check (collection in ('joy', 'safe-space', 'unsent-box')),
  category text not null default 'memory',
  title text not null,
  content text not null default '',
  photo_url text,
  tags text[] not null default '{}',
  is_favorite boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_personal_memories_user_col
  on public.personal_memories (user_id, collection, created_at desc);

create trigger personal_memories_updated_at
  before update on public.personal_memories
  for each row execute function public.handle_updated_at();

alter table public.personal_memories enable row level security;

create policy "Users manage their own personal memories"
  on public.personal_memories for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 11. future_letters (Letters to Myself)
-- -----------------------------------------------------------------------------
create table if not exists public.future_letters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  letter_type text not null default 'future-me'
    check (letter_type in ('future-me', 'past-me', 'unsent', 'forgiveness', 'gratitude', 'growth')),
  recipient_label text default '',
  title text not null,
  content text not null,
  unlock_date date,
  is_opened boolean not null default false,
  opened_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_future_letters_user_unlock
  on public.future_letters (user_id, unlock_date asc);

alter table public.future_letters enable row level security;

create policy "Users manage their own letters"
  on public.future_letters for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 12. garden_progress
-- -----------------------------------------------------------------------------
create table if not exists public.garden_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  growth_points integer not null default 0,
  level integer not null default 1,
  unlocked_items text[] not null default array['sprout-daisy'],
  total_journals integer not null default 0,
  total_checkins integer not null default 0,
  total_selfcare integer not null default 0,
  total_reflections integer not null default 0,
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger garden_progress_updated_at
  before update on public.garden_progress
  for each row execute function public.handle_updated_at();

alter table public.garden_progress enable row level security;

create policy "Users manage their own garden progress"
  on public.garden_progress for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 13. notification_preferences
-- -----------------------------------------------------------------------------
create table if not exists public.notification_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  notifications_enabled boolean not null default false,
  daily_checkin_enabled boolean not null default true,
  daily_checkin_time text not null default '09:00',
  journaling_reminder_enabled boolean not null default true,
  journaling_reminder_time text not null default '20:30',
  selfcare_reminder_enabled boolean not null default true,
  selfcare_reminder_time text not null default '15:00',
  future_letters_enabled boolean not null default true,
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger notification_preferences_updated_at
  before update on public.notification_preferences
  for each row execute function public.handle_updated_at();

alter table public.notification_preferences enable row level security;

create policy "Users manage their own notification preferences"
  on public.notification_preferences for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- Automatic bootstrap rows when a new user signs up
-- -----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'display_name', split_part(coalesce(new.email, 'Friend'), '@', 1))
  )
  on conflict (id) do nothing;

  insert into public.user_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  insert into public.garden_progress (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  insert into public.notification_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- Private storage bucket for optional journal & memory photo uploads
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('echosoul-media', 'echosoul-media', false)
on conflict (id) do nothing;

create policy "Users upload own EchoSoul media"
  on storage.objects for insert
  with check (
    bucket_id = 'echosoul-media'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users read own EchoSoul media"
  on storage.objects for select
  using (
    bucket_id = 'echosoul-media'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users delete own EchoSoul media"
  on storage.objects for delete
  using (
    bucket_id = 'echosoul-media'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
