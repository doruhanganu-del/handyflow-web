-- ============================================================
-- HandyFlow Web — Directory feature tables
-- Run this in the Supabase SQL editor (project inzoqaexmgtkwzkayqhb).
-- Idempotent: safe to re-run. Does NOT touch mobile `profiles`.
--
-- Adds: work_photos, services, certifications, reviews, contact_messages
-- plus RLS policies and storage buckets for uploaded files.
-- ============================================================

-- ---------- Portfolio photos (lucrări) ----------
create table if not exists public.work_photos (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  image_url   text not null,
  caption     text,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);
create index if not exists idx_work_photos_user on public.work_photos(user_id);

-- ---------- Services offered (servicii prestate) ----------
create table if not exists public.services (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  name        text not null,
  description text,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);
create index if not exists idx_services_user on public.services(user_id);

-- ---------- Certifications (certificări / autorizații) ----------
create table if not exists public.certifications (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  title       text not null,
  issuer      text,
  file_url    text,
  issued_at   date,
  created_at  timestamptz not null default now()
);
create index if not exists idx_certifications_user on public.certifications(user_id);

-- ---------- Reviews (recenzii) ----------
-- Clients submit reviews (status 'pending'); the professional (Premium) moderates.
create table if not exists public.reviews (
  id                   uuid primary key default uuid_generate_v4(),
  professional_user_id uuid references auth.users(id) on delete cascade not null,
  author_name          text not null,
  author_email         text,
  rating               integer not null check (rating between 1 and 5),
  comment              text,
  status               text not null default 'pending'
                         check (status in ('pending','approved','rejected')),
  created_at           timestamptz not null default now()
);
create index if not exists idx_reviews_professional on public.reviews(professional_user_id);
create index if not exists idx_reviews_status on public.reviews(status);

-- ---------- Contact messages (formular contact) ----------
create table if not exists public.contact_messages (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  email       text not null,
  message     text not null,
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
);

-- ============================================================
-- Row Level Security
-- ============================================================
alter table public.work_photos     enable row level security;
alter table public.services        enable row level security;
alter table public.certifications  enable row level security;
alter table public.reviews         enable row level security;
alter table public.contact_messages enable row level security;

-- work_photos: public read, owner full control
drop policy if exists work_photos_public_read on public.work_photos;
drop policy if exists work_photos_owner_all   on public.work_photos;
create policy work_photos_public_read on public.work_photos for select using (true);
create policy work_photos_owner_all on public.work_photos
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- services: public read, owner full control
drop policy if exists services_public_read on public.services;
drop policy if exists services_owner_all   on public.services;
create policy services_public_read on public.services for select using (true);
create policy services_owner_all on public.services
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- certifications: public read, owner full control
drop policy if exists certifications_public_read on public.certifications;
drop policy if exists certifications_owner_all   on public.certifications;
create policy certifications_public_read on public.certifications for select using (true);
create policy certifications_owner_all on public.certifications
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- reviews:
--   * anyone may read APPROVED reviews
--   * the professional may read ALL their own reviews (to moderate)
--   * anyone may submit a review, but only as 'pending'
--   * the professional may update/delete their own reviews (Premium gating is
--     enforced in the app layer)
drop policy if exists reviews_public_read_approved on public.reviews;
drop policy if exists reviews_owner_read           on public.reviews;
drop policy if exists reviews_public_insert        on public.reviews;
drop policy if exists reviews_owner_update         on public.reviews;
drop policy if exists reviews_owner_delete         on public.reviews;
create policy reviews_public_read_approved on public.reviews
  for select using (status = 'approved');
create policy reviews_owner_read on public.reviews
  for select using (auth.uid() = professional_user_id);
create policy reviews_public_insert on public.reviews
  for insert with check (status = 'pending');
create policy reviews_owner_update on public.reviews
  for update using (auth.uid() = professional_user_id)
  with check (auth.uid() = professional_user_id);
create policy reviews_owner_delete on public.reviews
  for delete using (auth.uid() = professional_user_id);

-- contact_messages: no public access. Only the service role (API route)
-- writes/reads. RLS enabled with no policies => denied for anon/authenticated.

-- ============================================================
-- Storage buckets (run once; safe to re-run)
-- ============================================================
insert into storage.buckets (id, name, public)
values ('work-photos', 'work-photos', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('certifications', 'certifications', true)
on conflict (id) do nothing;

-- Storage policies: public read; authenticated users may write only inside a
-- top-level folder named after their own user id (e.g. "<uid>/photo.jpg").
drop policy if exists "hf_storage_public_read" on storage.objects;
create policy "hf_storage_public_read" on storage.objects
  for select using (bucket_id in ('work-photos', 'certifications'));

drop policy if exists "hf_storage_owner_insert" on storage.objects;
create policy "hf_storage_owner_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('work-photos', 'certifications')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "hf_storage_owner_update" on storage.objects;
create policy "hf_storage_owner_update" on storage.objects
  for update to authenticated
  using (
    bucket_id in ('work-photos', 'certifications')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "hf_storage_owner_delete" on storage.objects;
create policy "hf_storage_owner_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id in ('work-photos', 'certifications')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ============================================================
-- GATA. Run, then verify in Table editor + Storage.
-- ============================================================
