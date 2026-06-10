-- ============================================================
-- HandyFlow Web — Trade taxonomy migration
-- Switches web_profiles.trade from the old 11-value English enum to the
-- canonical RO slug taxonomy used by the directory routes (/meseriasi/<slug>).
-- Run once in the Supabase SQL editor. Idempotent-ish (safe to re-run).
-- Does NOT touch the mobile `profiles` table.
-- ============================================================

-- 1) Drop the old CHECK constraint (name may vary; try common ones).
alter table public.web_profiles drop constraint if exists web_profiles_trade_check;

-- 2) Map existing old values -> new slugs.
update public.web_profiles set trade = case trade
  when 'plumber'    then 'instalator-sanitar'
  when 'builder'    then 'constructor-zidar'
  when 'painter'    then 'zugrav'
  when 'carpenter'  then 'tamplar'
  when 'roofer'     then 'acoperisuri-tinichigiu'
  when 'hvac'       then 'climatizare-hvac'
  when 'tiler'      then 'faiantar-mozaicar'
  when 'welder'     then 'sudor'
  when 'landscaper' then 'peisagist-gradinar'
  when 'other'      then 'alte-servicii'
  else trade -- 'electrician' and any already-migrated slugs stay as-is
end
where trade in (
  'plumber','builder','painter','carpenter','roofer',
  'hvac','tiler','welder','landscaper','other'
);

-- 3) Default for new rows.
alter table public.web_profiles alter column trade set default 'electrician';

-- 4) New CHECK with the full canonical slug set.
alter table public.web_profiles add constraint web_profiles_trade_check check (trade in (
  'electrician','instalator-sanitar','instalator-termic','instalator-gaze',
  'constructor-zidar','dulgher-fierar-betonist','izolator','zugrav',
  'faiantar-mozaicar','parchetar','montator-gips-carton','climatizare-hvac',
  'frigotehnist','tamplar','montator-usi-ferestre','geamgiu-sticlar',
  'specialist-mobila','acoperisuri-tinichigiu','pavator','peisagist-gradinar',
  'fantanar-putar','mecanic-auto','electrician-auto','tinichigiu-auto',
  'vopsitor-auto','vulcanizator','sudor','lacatus-mecanic','alpinist-utilitar',
  'specialist-curatenie','curatator-haine','curatator-tapiterii-covoare',
  'alte-servicii'
));

-- ============================================================
-- GATA. After running, verify: select distinct trade from public.web_profiles;
-- ============================================================
