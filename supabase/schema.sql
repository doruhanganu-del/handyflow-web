-- ============================================================
-- HandyFlow — Complete PostgreSQL Schema for Supabase
-- Safe to run multiple times (IF NOT EXISTS everywhere)
-- NOTE: "profiles" table belongs to the mobile app.
--       HandyFlow Web uses "web_profiles".
-- ============================================================

create extension if not exists "uuid-ossp";

-- ============================================================
-- 1. USER META
-- ============================================================
create table if not exists public.user_meta (
  id                     uuid primary key default uuid_generate_v4(),
  user_id                uuid references auth.users(id) on delete cascade not null unique,
  role                   text not null default 'professional' check (role in ('professional', 'client')),
  quote_count            integer not null default 0,
  contract_count         integer not null default 0,
  is_pro                 boolean not null default false,
  is_lifetime_tester     boolean not null default false,
  trial_started_at       timestamptz,
  trial_ends_at          timestamptz,
  stripe_customer_id     text,
  stripe_subscription_id text,
  subscription_status    text,
  onboarding_completed   boolean not null default false,
  preferred_currency     text not null default 'RON' check (preferred_currency in ('RON', 'EUR', 'GBP')),
  communication_tone     text not null default 'dumneavoastra' check (communication_tone in ('tu', 'dumneavoastra')),
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);

-- ============================================================
-- 2. WEB PROFILES (distinct from mobile app "profiles" table)
-- ============================================================
create table if not exists public.web_profiles (
  id                  uuid primary key default uuid_generate_v4(),
  user_id             uuid references auth.users(id) on delete cascade not null unique,
  display_name        text not null default '',
  trade               text not null default 'other' check (trade in (
    'electrician','plumber','builder','painter','carpenter',
    'roofer','hvac','tiler','welder','landscaper','other'
  )),
  city                text not null default '',
  county              text not null default '',
  country             text not null default 'RO',
  bio                 text,
  phone               text,
  website             text,
  portfolio_urls      text[] not null default '{}',
  avatar_url          text,
  slug                text unique,
  is_name_public      boolean not null default true,
  is_trade_public     boolean not null default true,
  is_city_public      boolean not null default true,
  is_bio_public       boolean not null default true,
  is_phone_public     boolean not null default false,
  is_website_public   boolean not null default true,
  is_portfolio_public boolean not null default true,
  is_avatar_public    boolean not null default true,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- ============================================================
-- 3. CLIENTS
-- ============================================================
create table if not exists public.clients (
  id              uuid primary key default uuid_generate_v4(),
  professional_id uuid references auth.users(id) on delete cascade not null,
  name            text not null,
  phone           text,
  email           text,
  address         text,
  is_company      boolean not null default false,
  tax_id          text,
  notes           text,
  created_at      timestamptz not null default now()
);

-- ============================================================
-- 4. PRICEBOOK
-- ============================================================
create table if not exists public.pricebook_items (
  id              uuid primary key default uuid_generate_v4(),
  professional_id uuid references auth.users(id) on delete cascade not null,
  trade           text not null,
  name            text not null,
  unit            text not null default 'buc',
  unit_price      numeric(10,2) not null default 0,
  vat_rate        numeric(5,2) not null default 19.00,
  is_active       boolean not null default true,
  created_at      timestamptz not null default now()
);

-- ============================================================
-- 5. QUOTES
-- ============================================================
create table if not exists public.quotes (
  id                 uuid primary key default uuid_generate_v4(),
  professional_id    uuid references auth.users(id) on delete cascade not null,
  client_id          uuid references public.clients(id) on delete set null,
  items              jsonb not null default '[]',
  subtotal           numeric(10,2) not null default 0,
  vat_total          numeric(10,2) not null default 0,
  total              numeric(10,2) not null default 0,
  currency           text not null default 'RON' check (currency in ('RON', 'EUR', 'GBP')),
  communication_tone text not null default 'dumneavoastra' check (communication_tone in ('tu', 'dumneavoastra')),
  notes              text,
  valid_until        date,
  status             text not null default 'draft' check (status in ('draft','sent','accepted','rejected')),
  created_at         timestamptz not null default now()
);

-- ============================================================
-- 6. PROJECTS
-- ============================================================
create table if not exists public.projects (
  id              uuid primary key default uuid_generate_v4(),
  professional_id uuid references auth.users(id) on delete cascade not null,
  client_id       uuid references public.clients(id) on delete set null,
  quote_id        uuid references public.quotes(id) on delete set null,
  title           text not null,
  description     text,
  status          text not null default 'lead' check (status in (
    'lead','pending','scheduled','active','pending_review','closed'
  )),
  payment_status  text not null default 'unpaid' check (payment_status in ('unpaid','partial','paid')),
  scheduled_date  date,
  total_value     numeric(10,2) not null default 0,
  amount_paid     numeric(10,2) not null default 0,
  currency        text not null default 'RON' check (currency in ('RON', 'EUR', 'GBP')),
  follow_up_at    timestamptz,
  photo_urls      text[] not null default '{}',
  notes           text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ============================================================
-- 7. CONTRACTS
-- ============================================================
create table if not exists public.contracts (
  id              uuid primary key default uuid_generate_v4(),
  professional_id uuid references auth.users(id) on delete cascade not null,
  client_id       uuid references public.clients(id) on delete set null,
  project_id      uuid references public.projects(id) on delete set null,
  quote_id        uuid references public.quotes(id) on delete set null,
  contract_number text not null,
  content         text not null,
  signed_at       timestamptz,
  created_at      timestamptz not null default now()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table public.user_meta          enable row level security;
alter table public.web_profiles       enable row level security;
alter table public.clients            enable row level security;
alter table public.pricebook_items    enable row level security;
alter table public.quotes             enable row level security;
alter table public.projects           enable row level security;
alter table public.contracts          enable row level security;

-- Drop existing policies before recreating (safe re-run)
do $$ begin
  drop policy if exists "user_meta_select_own"       on public.user_meta;
  drop policy if exists "user_meta_insert_own"       on public.user_meta;
  drop policy if exists "user_meta_update_own"       on public.user_meta;
  drop policy if exists "web_profiles_select_public" on public.web_profiles;
  drop policy if exists "web_profiles_insert_own"    on public.web_profiles;
  drop policy if exists "web_profiles_update_own"    on public.web_profiles;
  drop policy if exists "clients_own"                on public.clients;
  drop policy if exists "pricebook_own"              on public.pricebook_items;
  drop policy if exists "quotes_own"                 on public.quotes;
  drop policy if exists "projects_own"               on public.projects;
  drop policy if exists "contracts_own"              on public.contracts;
end $$;

create policy "user_meta_select_own"       on public.user_meta    for select using (auth.uid() = user_id);
create policy "user_meta_insert_own"       on public.user_meta    for insert with check (auth.uid() = user_id);
create policy "user_meta_update_own"       on public.user_meta    for update using (auth.uid() = user_id);

create policy "web_profiles_select_public" on public.web_profiles for select using (true);
create policy "web_profiles_insert_own"    on public.web_profiles for insert with check (auth.uid() = user_id);
create policy "web_profiles_update_own"    on public.web_profiles for update using (auth.uid() = user_id);

create policy "clients_own"                on public.clients       for all using (auth.uid() = professional_id);
create policy "pricebook_own"              on public.pricebook_items for all using (auth.uid() = professional_id);
create policy "quotes_own"                 on public.quotes        for all using (auth.uid() = professional_id);
create policy "projects_own"               on public.projects      for all using (auth.uid() = professional_id);
create policy "contracts_own"              on public.contracts     for all using (auth.uid() = professional_id);

-- ============================================================
-- TRIGGERS
-- ============================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.user_meta (user_id, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'role', 'professional'))
  on conflict (user_id) do nothing;

  insert into public.web_profiles (user_id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', ''))
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_web_profiles_updated_at on public.web_profiles;
drop trigger if exists set_projects_updated_at     on public.projects;
drop trigger if exists set_user_meta_updated_at    on public.user_meta;

create trigger set_web_profiles_updated_at before update on public.web_profiles for each row execute procedure public.set_updated_at();
create trigger set_projects_updated_at     before update on public.projects      for each row execute procedure public.set_updated_at();
create trigger set_user_meta_updated_at    before update on public.user_meta     for each row execute procedure public.set_updated_at();

-- ============================================================
-- PRICEBOOK SEED (called from onboarding)
-- ============================================================
create or replace function public.seed_pricebook(p_user_id uuid, p_trade text)
returns void language plpgsql security definer as $$
begin
  if p_trade = 'electrician' then
    insert into public.pricebook_items (professional_id, trade, name, unit, unit_price, vat_rate) values
      (p_user_id, 'electrician', 'Montaj priză simplă',          'buc', 40,  19),
      (p_user_id, 'electrician', 'Montaj întrerupător',          'buc', 35,  19),
      (p_user_id, 'electrician', 'Montaj tablou electric 12 mod','buc', 350, 19),
      (p_user_id, 'electrician', 'Trasare cablu în tub',         'm',   15,  19),
      (p_user_id, 'electrician', 'Instalare corp iluminat',      'buc', 60,  19),
      (p_user_id, 'electrician', 'Verificare instalație',        'h',   120, 19);
  end if;
  if p_trade = 'plumber' then
    insert into public.pricebook_items (professional_id, trade, name, unit, unit_price, vat_rate) values
      (p_user_id, 'plumber', 'Montaj robinet',          'buc', 80,  19),
      (p_user_id, 'plumber', 'Montaj WC suspendat',     'buc', 400, 19),
      (p_user_id, 'plumber', 'Montaj chiuvetă',         'buc', 200, 19),
      (p_user_id, 'plumber', 'Trasare țeavă PPR',       'm',   25,  19),
      (p_user_id, 'plumber', 'Montaj boiler electric',  'buc', 300, 19),
      (p_user_id, 'plumber', 'Reparare avarie',         'h',   150, 19);
  end if;
  if p_trade = 'builder' then
    insert into public.pricebook_items (professional_id, trade, name, unit, unit_price, vat_rate) values
      (p_user_id, 'builder', 'Zidărie cărămidă',         'm2', 120, 19),
      (p_user_id, 'builder', 'Tencuială manuală',        'm2', 40,  19),
      (p_user_id, 'builder', 'Șapă autonivelantă',       'm2', 35,  19),
      (p_user_id, 'builder', 'Montaj rigips simplu',     'm2', 60,  19),
      (p_user_id, 'builder', 'Termoizolație polistiren', 'm2', 95,  19),
      (p_user_id, 'builder', 'Manoperă generală',        'h',  80,  19);
  end if;
  if p_trade = 'painter' then
    insert into public.pricebook_items (professional_id, trade, name, unit, unit_price, vat_rate) values
      (p_user_id, 'painter', 'Vopsit pereți (2 straturi)', 'm2', 18,  19),
      (p_user_id, 'painter', 'Glet finisaj',               'm2', 22,  19),
      (p_user_id, 'painter', 'Vopsit tâmplărie',           'buc',120, 19),
      (p_user_id, 'painter', 'Tapet aplicat',              'm2', 30,  19),
      (p_user_id, 'painter', 'Decapare vopsea veche',      'm2', 15,  19),
      (p_user_id, 'painter', 'Manoperă generală',          'h',  60,  19);
  end if;
  if p_trade not in ('electrician','plumber','builder','painter') then
    insert into public.pricebook_items (professional_id, trade, name, unit, unit_price, vat_rate) values
      (p_user_id, p_trade, 'Manoperă generală',   'h',   80, 19),
      (p_user_id, p_trade, 'Material consumabil', 'buc', 50, 19),
      (p_user_id, p_trade, 'Deplasare',           'km',  3,  19);
  end if;
end;
$$;

-- ============================================================
-- INDEXES (IF NOT EXISTS)
-- ============================================================
create index if not exists idx_web_profiles_slug        on public.web_profiles(slug);
create index if not exists idx_web_profiles_trade       on public.web_profiles(trade);
create index if not exists idx_web_profiles_city        on public.web_profiles(city);
create index if not exists idx_clients_professional     on public.clients(professional_id);
create index if not exists idx_quotes_professional      on public.quotes(professional_id);
create index if not exists idx_projects_professional    on public.projects(professional_id);
create index if not exists idx_projects_status          on public.projects(status);
