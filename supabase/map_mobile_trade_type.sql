-- ============================================================
-- HandyFlow — Map the mobile app's trade_type to the web trade slug
-- Mobile stores profiles.trade_type as a comma-separated list of trade LABELS
-- (e.g. "Electrician,Instalator Sanitar"). The web directory uses a single RO
-- slug. We derive web_profiles.trade from the FIRST label in trade_type.
-- Idempotent.
-- ============================================================

create or replace function public.trade_label_to_slug(label text)
returns text language sql immutable as $$
  select case trim(label)
    when 'Electrician' then 'electrician'
    when 'Instalator Sanitar' then 'instalator-sanitar'
    when 'Instalator Termic' then 'instalator-termic'
    when 'Instalator Gaze' then 'instalator-gaze'
    when 'Constructor / Zidar' then 'constructor-zidar'
    when 'Dulgher / Fierar-Betonist' then 'dulgher-fierar-betonist'
    when 'Izolator' then 'izolator'
    when 'Zugrav' then 'zugrav'
    when 'Faiantar / Mozaicar' then 'faiantar-mozaicar'
    when 'Parchetar' then 'parchetar'
    when 'Montator Gips-Carton' then 'montator-gips-carton'
    when 'Specialist Climatizare / HVAC' then 'climatizare-hvac'
    when 'Frigotehnist' then 'frigotehnist'
    when 'Tamplar' then 'tamplar'
    when 'Montator Usi / Ferestre' then 'montator-usi-ferestre'
    when 'Geamgiu / Sticlar' then 'geamgiu-sticlar'
    when 'Specialist Mobila' then 'specialist-mobila'
    when 'Montator Acoperisuri / Tinichigiu' then 'acoperisuri-tinichigiu'
    when 'Pavator' then 'pavator'
    when 'Peisagist / Gradinar' then 'peisagist-gradinar'
    when 'Fantanar / Putar' then 'fantanar-putar'
    when 'Mecanic Auto' then 'mecanic-auto'
    when 'Electrician Auto' then 'electrician-auto'
    when 'Tinichigiu Auto' then 'tinichigiu-auto'
    when 'Vopsitor Auto' then 'vopsitor-auto'
    when 'Vulcanizator' then 'vulcanizator'
    when 'Sudor' then 'sudor'
    when 'Lacatus Mecanic' then 'lacatus-mecanic'
    when 'Alpinist Utilitar' then 'alpinist-utilitar'
    when 'Specialist Curatenie' then 'specialist-curatenie'
    when 'Curatator Haine' then 'curatator-haine'
    when 'Curatator Tapiterii / Covoare' then 'curatator-tapiterii-covoare'
    else null
  end;
$$;

-- profiles -> web_profiles, now deriving trade from trade_type's first label.
create or replace function public.sync_profiles_to_web()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if pg_trigger_depth() > 1 then return new; end if;
  update public.web_profiles w set
    display_name   = coalesce(nullif(new.company_name, ''), nullif(new.display_name, ''), w.display_name),
    phone          = coalesce(nullif(new.company_phone, ''), new.phone),
    trade          = coalesce(public.trade_label_to_slug(split_part(coalesce(new.trade_type, ''), ',', 1)), new.trade),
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

-- Make the profiles trigger also fire on trade_type changes.
drop trigger if exists trg_sync_profiles_to_web on public.profiles;
create trigger trg_sync_profiles_to_web
  after update of display_name, company_name, company_phone, trade, trade_type, city, county,
    country, bio, phone, portfolio_urls, avatar_url, email, is_name_public, is_trade_public,
    is_city_public, is_bio_public, is_phone_public, is_portfolio_public, is_avatar_public
  on public.profiles
  for each row execute procedure public.sync_profiles_to_web();

-- Backfill any existing trade_type data (none yet expected, harmless).
update public.web_profiles w set
  trade = public.trade_label_to_slug(split_part(p.trade_type, ',', 1))
from public.profiles p
where p.id = w.user_id
  and coalesce(p.trade_type, '') <> ''
  and public.trade_label_to_slug(split_part(p.trade_type, ',', 1)) is not null
  and w.trade is distinct from public.trade_label_to_slug(split_part(p.trade_type, ',', 1));
