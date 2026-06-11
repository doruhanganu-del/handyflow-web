-- ============================================================
-- HandyFlow — Romanian localities (județe + orașe + comune)
-- Reference data for the location page hierarchy (/locatii-meseriasi/<slug>)
-- and the homepage filters/carousel. Run in the Supabase SQL editor.
-- Idempotent.
--
-- Granularity: administrative units (municipii, orașe, comune) — NOT villages.
-- `slug` is "<county>-<locality>" (diacritics stripped), e.g. "cluj-cluj-napoca".
-- Manual additions: insert rows with is_manual = true (e.g. via the Supabase
-- table editor) — the seed never overwrites them.
-- ============================================================

create table if not exists public.localities (
  id          uuid primary key default uuid_generate_v4(),
  county      text not null,                 -- Județ, ex. "Cluj"
  county_slug text not null,                 -- ex. "cluj"
  name        text not null,                 -- Localitate, ex. "Cluj-Napoca"
  type        text,                          -- "municipiu" | "oras" | "comuna"
  slug        text not null unique,          -- "<county>-<locality>", ex. "cluj-cluj-napoca"
  is_manual   boolean not null default false,
  created_at  timestamptz not null default now()
);

create index if not exists idx_localities_county on public.localities(county_slug);
create index if not exists idx_localities_name   on public.localities(name);

-- Public reference data: readable by everyone, writable only via service role.
alter table public.localities enable row level security;
drop policy if exists localities_public_read on public.localities;
create policy localities_public_read on public.localities
  for select using (true);
