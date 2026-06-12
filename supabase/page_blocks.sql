-- Editable per-page content blocks (FAQ accordion w/ schema, rich text, CTA).
-- Rendered by <PageBlocks path="..."/>; FAQ blocks also emit FAQPage JSON-LD.
-- Manage rows from the Supabase Table Editor.

create table if not exists public.page_blocks (
  id uuid primary key default gen_random_uuid(),
  path text not null,                       -- page path, e.g. '/', '/meseriasi/electrician', '/locatii-meseriasi/bucuresti-bucuresti'
  position int not null default 0,          -- order on the page (ascending)
  type text not null check (type in ('faq','richtext','cta')),
  data jsonb not null default '{}'::jsonb,  -- shape depends on type (see below)
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists page_blocks_path_idx on public.page_blocks (path);

alter table public.page_blocks enable row level security;
drop policy if exists "page_blocks public read" on public.page_blocks;
create policy "page_blocks public read" on public.page_blocks for select using (true);

-- data shapes:
--   faq      { "title": "Întrebări frecvente", "items": [ { "q": "...", "a": "..." } ] }
--   richtext { "title": "...", "html": "<p>...</p>" }
--   cta      { "title": "...", "text": "...", "button_label": "...", "button_href": "/..." }
