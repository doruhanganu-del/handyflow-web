-- ============================================================
-- HandyFlow — Normalize legacy/English trade values on web_profiles to the RO
-- taxonomy so directory pages work. The mobile app's default trade is 'other'
-- (and the old English enum), which aren't valid web directory trade slugs.
-- Folded into the BEFORE trigger so every write (incl. mobile->web sync) is
-- normalized. Idempotent.
-- ============================================================

create or replace function public.web_profiles_autoslug()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  base text;
  candidate text;
begin
  -- Normalize legacy/English trade values to the RO taxonomy.
  new.trade := case new.trade
    when 'other'      then 'alte-servicii'
    when 'plumber'    then 'instalator-sanitar'
    when 'builder'    then 'constructor-zidar'
    when 'painter'    then 'zugrav'
    when 'carpenter'  then 'tamplar'
    when 'roofer'     then 'acoperisuri-tinichigiu'
    when 'hvac'       then 'climatizare-hvac'
    when 'tiler'      then 'faiantar-mozaicar'
    when 'welder'     then 'sudor'
    when 'landscaper' then 'peisagist-gradinar'
    else new.trade
  end;

  -- Auto-generate a unique slug when a profile has a name but no slug yet.
  if (new.slug is null or new.slug = '') and coalesce(new.display_name, '') <> '' then
    base := public.slugify_ro(new.display_name);
    if base = '' then base := 'mester'; end if;
    candidate := base || '-' || substr(md5(random()::text || coalesce(new.user_id::text, '')), 1, 6);
    while exists (
      select 1 from public.web_profiles w
      where w.slug = candidate and w.user_id is distinct from new.user_id
    ) loop
      candidate := base || '-' || substr(md5(random()::text || clock_timestamp()::text), 1, 6);
    end loop;
    new.slug := candidate;
  end if;
  return new;
end; $$;

-- Backfill existing rows holding legacy trade values.
update public.web_profiles set trade = case trade
    when 'other'      then 'alte-servicii'
    when 'plumber'    then 'instalator-sanitar'
    when 'builder'    then 'constructor-zidar'
    when 'painter'    then 'zugrav'
    when 'carpenter'  then 'tamplar'
    when 'roofer'     then 'acoperisuri-tinichigiu'
    when 'hvac'       then 'climatizare-hvac'
    when 'tiler'      then 'faiantar-mozaicar'
    when 'welder'     then 'sudor'
    when 'landscaper' then 'peisagist-gradinar'
    else trade
  end
where trade in ('other','plumber','builder','painter','carpenter','roofer','hvac','tiler','welder','landscaper');
