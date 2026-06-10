-- ============================================================
-- RESTORE MOBILE APP "profiles" TABLE
-- Run this AFTER reset_and_install.sql to restore the mobile
-- app's cloud sync table. This is separate from web_profiles.
-- ============================================================

-- Recreate the mobile app's profiles table
-- Mobile app accesses this with: .eq('id', userId)
-- where id IS the auth.users.id directly (not a separate FK)
create table if not exists public.profiles (
  id                  uuid primary key references auth.users(id) on delete cascade,
  company_name        text,
  company_phone       text,
  email               text,
  is_premium          boolean not null default false,
  trade_type          text,
  subscription_type   text,
  trial_start_date    timestamptz,
  updated_at          timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Drop any leftover policies from web install before recreating
do $$ begin
  drop policy if exists "profiles_select_public" on public.profiles;
  drop policy if exists "profiles_insert_own"    on public.profiles;
  drop policy if exists "profiles_update_own"    on public.profiles;
  drop policy if exists "profiles_select_own"    on public.profiles;
  drop policy if exists "profiles_own"           on public.profiles;
end $$;

create policy "mobile_profiles_own" on public.profiles
  for all using (auth.uid() = id);

-- Index for mobile sync queries
create index if not exists idx_mobile_profiles_id on public.profiles(id);

-- ============================================================
-- GATA. "profiles" table restored for mobile app.
-- ============================================================
