-- ============================================================
-- HandyFlow — Fix mobile->web company name + drop website from sync
-- The mobile app upserts profiles {company_name, company_phone, email,
-- is_premium, trade_type}. company_name/company_phone/trade_type didn't exist,
-- so the upsert failed and the name never reached the web (blank on dashboard).
-- Add those columns and map company_name<->display_name, company_phone<->phone
-- in the bidirectional sync. Also removes the now-deleted "website" field from
-- the sync. Idempotent.
-- ============================================================

alter table public.profiles add column if not exists company_name  text;
alter table public.profiles add column if not exists company_phone text;
alter table public.profiles add column if not exists trade_type     text;

-- profiles -> web_profiles (mobile company_name/phone become web display_name/phone)
create or replace function public.sync_profiles_to_web()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if pg_trigger_depth() > 1 then return new; end if;
  update public.web_profiles w set
    display_name   = coalesce(nullif(new.company_name, ''), nullif(new.display_name, ''), w.display_name),
    phone          = coalesce(nullif(new.company_phone, ''), new.phone),
    trade          = new.trade,
    city           = new.city,
    county         = new.county,
    country        = new.country,
    bio            = new.bio,
    portfolio_urls = new.portfolio_urls,
    avatar_url     = new.avatar_url,
    email          = new.email,
    is_name_public      = new.is_name_public,
    is_trade_public     = new.is_trade_public,
    is_city_public      = new.is_city_public,
    is_bio_public       = new.is_bio_public,
    is_phone_public     = new.is_phone_public,
    is_portfolio_public = new.is_portfolio_public,
    is_avatar_public    = new.is_avatar_public,
    updated_at          = now()
  where w.user_id = new.id;
  return new;
end; $$;

-- web_profiles -> profiles (web display_name/phone mirror into company_name/phone too)
create or replace function public.sync_web_to_profiles()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if pg_trigger_depth() > 1 then return new; end if;
  update public.profiles p set
    display_name   = new.display_name,
    company_name   = new.display_name,
    phone          = new.phone,
    company_phone  = new.phone,
    trade          = new.trade,
    city           = new.city,
    county         = new.county,
    country        = new.country,
    bio            = new.bio,
    portfolio_urls = new.portfolio_urls,
    avatar_url     = new.avatar_url,
    email          = new.email,
    is_name_public      = new.is_name_public,
    is_trade_public     = new.is_trade_public,
    is_city_public      = new.is_city_public,
    is_bio_public       = new.is_bio_public,
    is_phone_public     = new.is_phone_public,
    is_portfolio_public = new.is_portfolio_public,
    is_avatar_public    = new.is_avatar_public,
    updated_at          = now()
  where p.id = new.user_id;
  return new;
end; $$;

-- Recreate triggers: drop website/is_website_public from the column lists,
-- add company_name/company_phone so mobile writes fire the sync.
drop trigger if exists trg_sync_profiles_to_web on public.profiles;
create trigger trg_sync_profiles_to_web
  after update of display_name, company_name, company_phone, trade, city, county, country,
    bio, phone, portfolio_urls, avatar_url, email, is_name_public, is_trade_public,
    is_city_public, is_bio_public, is_phone_public, is_portfolio_public, is_avatar_public
  on public.profiles
  for each row execute procedure public.sync_profiles_to_web();

drop trigger if exists trg_sync_web_to_profiles on public.web_profiles;
create trigger trg_sync_web_to_profiles
  after update of display_name, trade, city, county, country, bio, phone,
    portfolio_urls, avatar_url, email, is_name_public, is_trade_public, is_city_public,
    is_bio_public, is_phone_public, is_portfolio_public, is_avatar_public
  on public.web_profiles
  for each row execute procedure public.sync_web_to_profiles();

-- Backfill profiles.company_name/phone from existing web display_name/phone.
update public.profiles p set
  company_name  = w.display_name,
  company_phone = w.phone
from public.web_profiles w
where w.user_id = p.id
  and (p.company_name is distinct from w.display_name or p.company_phone is distinct from w.phone);
