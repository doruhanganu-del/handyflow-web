-- ============================================================
-- HandyFlow Web — Client accounts, hires (work decisions), chat, gated reviews
-- Run once in the Supabase SQL editor. Idempotent-ish.
-- Profiles stay publicly readable (no account needed to view contact info).
-- Accounts are only needed to: chat, mark a hire, and leave a review.
-- ============================================================

-- ---------- HIRES (client "decided to work with this pro") ----------
create table if not exists public.hires (
  id                   uuid primary key default uuid_generate_v4(),
  client_user_id       uuid references auth.users(id) on delete cascade not null,
  professional_user_id uuid references auth.users(id) on delete cascade not null,
  created_at           timestamptz not null default now(),
  unique (client_user_id, professional_user_id)
);
create index if not exists idx_hires_pro on public.hires(professional_user_id);

alter table public.hires enable row level security;
drop policy if exists hires_client_insert on public.hires;
drop policy if exists hires_participants_select on public.hires;
drop policy if exists hires_client_delete on public.hires;
create policy hires_client_insert on public.hires
  for insert with check (auth.uid() = client_user_id);
create policy hires_participants_select on public.hires
  for select using (auth.uid() = client_user_id or auth.uid() = professional_user_id);
create policy hires_client_delete on public.hires
  for delete using (auth.uid() = client_user_id);

-- Denormalized public counter on the profile ("lucrări obținute").
alter table public.web_profiles add column if not exists hire_count integer not null default 0;

create or replace function public.bump_hire_count()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    update public.web_profiles set hire_count = hire_count + 1
      where user_id = new.professional_user_id;
  elsif tg_op = 'DELETE' then
    update public.web_profiles set hire_count = greatest(0, hire_count - 1)
      where user_id = old.professional_user_id;
  end if;
  return null;
end; $$;

drop trigger if exists trg_bump_hire_count on public.hires;
create trigger trg_bump_hire_count after insert or delete on public.hires
  for each row execute procedure public.bump_hire_count();

-- ---------- REVIEWS: tie to a client account + require a hire ----------
alter table public.reviews add column if not exists client_user_id uuid references auth.users(id) on delete set null;

-- One review per client per professional.
create unique index if not exists uniq_review_client_pro
  on public.reviews(client_user_id, professional_user_id)
  where client_user_id is not null;

-- Replace the old anonymous insert policy with a hire-gated one.
drop policy if exists reviews_public_insert on public.reviews;
drop policy if exists reviews_client_insert on public.reviews;
create policy reviews_client_insert on public.reviews
  for insert with check (
    status = 'pending'
    and client_user_id = auth.uid()
    and exists (
      select 1 from public.hires h
      where h.client_user_id = auth.uid()
        and h.professional_user_id = reviews.professional_user_id
    )
  );

-- ---------- CHAT: conversations + messages ----------
create table if not exists public.conversations (
  id                   uuid primary key default uuid_generate_v4(),
  client_user_id       uuid references auth.users(id) on delete cascade not null,
  professional_user_id uuid references auth.users(id) on delete cascade not null,
  created_at           timestamptz not null default now(),
  unique (client_user_id, professional_user_id)
);
alter table public.conversations enable row level security;
drop policy if exists conversations_participants_select on public.conversations;
drop policy if exists conversations_participants_insert on public.conversations;
create policy conversations_participants_select on public.conversations
  for select using (auth.uid() = client_user_id or auth.uid() = professional_user_id);
create policy conversations_participants_insert on public.conversations
  for insert with check (auth.uid() = client_user_id or auth.uid() = professional_user_id);

create table if not exists public.messages (
  id              uuid primary key default uuid_generate_v4(),
  conversation_id uuid references public.conversations(id) on delete cascade not null,
  sender_user_id  uuid references auth.users(id) on delete cascade not null,
  body            text not null,
  created_at      timestamptz not null default now(),
  read_at         timestamptz
);
create index if not exists idx_messages_conversation on public.messages(conversation_id, created_at);

alter table public.messages enable row level security;
drop policy if exists messages_participants_select on public.messages;
drop policy if exists messages_participants_insert on public.messages;
create policy messages_participants_select on public.messages
  for select using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (c.client_user_id = auth.uid() or c.professional_user_id = auth.uid())
    )
  );
create policy messages_participants_insert on public.messages
  for insert with check (
    sender_user_id = auth.uid()
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (c.client_user_id = auth.uid() or c.professional_user_id = auth.uid())
    )
  );

-- Enable Supabase Realtime for live chat (ignore if already added).
do $$ begin
  alter publication supabase_realtime add table public.messages;
exception when duplicate_object then null;
end $$;

-- ============================================================
-- GATA.
-- ============================================================
