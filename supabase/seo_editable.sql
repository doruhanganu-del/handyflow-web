-- ============================================================
-- HandyFlow — Editable SEO: robots.txt config + per-page meta overrides
-- Edit these rows in the Supabase Table Editor; the site picks them up (ISR).
-- ============================================================

-- Singleton robots.txt config.
create table if not exists public.site_settings (
  id              int primary key default 1,
  robots_allow    text   not null default '/',
  robots_disallow text[] not null default array['/dashboard','/api/','/auth/','/onboarding','/cauta'],
  updated_at      timestamptz not null default now(),
  constraint site_settings_singleton check (id = 1)
);
insert into public.site_settings (id) values (1) on conflict (id) do nothing;

alter table public.site_settings enable row level security;
drop policy if exists site_settings_read on public.site_settings;
create policy site_settings_read on public.site_settings for select using (true);

-- Per-page meta overrides, keyed by path (e.g. '/', '/meseriasi', '/meseriasi/electrician').
create table if not exists public.seo_meta (
  path        text primary key,
  title       text,
  description text,
  og_image    text,
  noindex     boolean not null default false,
  updated_at  timestamptz not null default now()
);

alter table public.seo_meta enable row level security;
drop policy if exists seo_meta_read on public.seo_meta;
create policy seo_meta_read on public.seo_meta for select using (true);
