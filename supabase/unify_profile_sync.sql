-- ============================================================
-- HandyFlow — Unify & bidirectionally sync profiles <-> web_profiles
-- Every account (web or mobile signup) gets a row in BOTH tables. Profile
-- CONTENT (name, trade, location, bio, contact, photos, privacy toggles, email)
-- stays mirrored both ways. Mobile-only columns (is_premium, subscription_type,
-- trial_start_date, active_device_id) and web-only columns (slug, hire_count,
-- company) are NOT synced. Loop-safe via pg_trigger_depth().
-- Idempotent.
-- ============================================================

-- 1) Email visible in both tables.
alter table public.profiles     add column if not exists email text;
alter table public.web_profiles add column if not exists email text;

-- 2) trade taxonomies differ between the two tables (mobile=English enum,
--    web=RO slugs). Relax the CHECKs so trade can sync; validity is enforced by
--    the app (onboarding only offers valid slugs).
alter table public.profiles     drop constraint if exists profiles_trade_check;
alter table public.web_profiles drop constraint if exists web_profiles_trade_check;

-- 3) Ensure a row in BOTH tables for every auth user, and backfill email
--    (done BEFORE creating the sync triggers, so it doesn't trigger syncs).
insert into public.profiles (id, user_id, email)
select u.id, u.id, u.email
from auth.users u
left join public.profiles p on p.id = u.id
where p.id is null
on conflict (id) do nothing;

insert into public.web_profiles (user_id, display_name, email)
select u.id, '', u.email
from auth.users u
left join public.web_profiles w on w.user_id = u.id
where w.user_id is null
on conflict (user_id) do nothing;

update public.profiles p set email = u.email
from auth.users u where u.id = p.id and p.email is distinct from u.email;
update public.web_profiles w set email = u.email
from auth.users u where u.id = w.user_id and w.email is distinct from u.email;

-- 4) Signup trigger now provisions user_meta + web_profiles + profiles (with email).
--    NOTE: the profiles insert is on-conflict-do-nothing so it won't clobber the
--    mobile app's own profiles row.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.user_meta (user_id, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'role', 'professional'))
  on conflict (user_id) do nothing;

  insert into public.web_profiles (user_id, display_name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', ''), new.email)
  on conflict (user_id) do nothing;

  insert into public.profiles (id, user_id, email)
  values (new.id, new.id, new.email)
  on conflict (id) do nothing;

  return new;
end; $$;

-- 5) Bidirectional content sync (UPDATE-only; loop-safe via depth guard).
create or replace function public.sync_profiles_to_web()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if pg_trigger_depth() > 1 then return new; end if;
  update public.web_profiles w set
    display_name        = new.display_name,
    trade               = new.trade,
    city                = new.city,
    county              = new.county,
    country             = new.country,
    bio                 = new.bio,
    phone               = new.phone,
    website             = new.website,
    portfolio_urls      = new.portfolio_urls,
    avatar_url          = new.avatar_url,
    email               = new.email,
    is_name_public      = new.is_name_public,
    is_trade_public     = new.is_trade_public,
    is_city_public      = new.is_city_public,
    is_bio_public       = new.is_bio_public,
    is_phone_public     = new.is_phone_public,
    is_website_public   = new.is_website_public,
    is_portfolio_public = new.is_portfolio_public,
    is_avatar_public    = new.is_avatar_public,
    updated_at          = now()
  where w.user_id = new.id;
  return new;
end; $$;

create or replace function public.sync_web_to_profiles()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if pg_trigger_depth() > 1 then return new; end if;
  update public.profiles p set
    display_name        = new.display_name,
    trade               = new.trade,
    city                = new.city,
    county              = new.county,
    country             = new.country,
    bio                 = new.bio,
    phone               = new.phone,
    website             = new.website,
    portfolio_urls      = new.portfolio_urls,
    avatar_url          = new.avatar_url,
    email               = new.email,
    is_name_public      = new.is_name_public,
    is_trade_public     = new.is_trade_public,
    is_city_public      = new.is_city_public,
    is_bio_public       = new.is_bio_public,
    is_phone_public     = new.is_phone_public,
    is_website_public   = new.is_website_public,
    is_portfolio_public = new.is_portfolio_public,
    is_avatar_public    = new.is_avatar_public,
    updated_at          = now()
  where p.id = new.user_id;
  return new;
end; $$;

revoke execute on function public.sync_profiles_to_web() from anon, authenticated, public;
revoke execute on function public.sync_web_to_profiles() from anon, authenticated, public;

-- Fire only when a CONTENT column changes (membership-only updates don't sync).
drop trigger if exists trg_sync_profiles_to_web on public.profiles;
create trigger trg_sync_profiles_to_web
  after update of display_name, trade, city, county, country, bio, phone, website,
    portfolio_urls, avatar_url, email, is_name_public, is_trade_public, is_city_public,
    is_bio_public, is_phone_public, is_website_public, is_portfolio_public, is_avatar_public
  on public.profiles
  for each row execute procedure public.sync_profiles_to_web();

drop trigger if exists trg_sync_web_to_profiles on public.web_profiles;
create trigger trg_sync_web_to_profiles
  after update of display_name, trade, city, county, country, bio, phone, website,
    portfolio_urls, avatar_url, email, is_name_public, is_trade_public, is_city_public,
    is_bio_public, is_phone_public, is_website_public, is_portfolio_public, is_avatar_public
  on public.web_profiles
  for each row execute procedure public.sync_web_to_profiles();
