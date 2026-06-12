-- ============================================================
-- HandyFlow — Auto-generate web_profiles.slug for directory visibility
-- Accounts created in the MOBILE app sync their name into web_profiles but have
-- no slug (slug is web-specific). Without a slug they can't appear in the public
-- directory. This generates a unique slug whenever a profile has a display_name
-- but no slug yet. Web onboarding still sets its own slug explicitly (this only
-- fills the gap). Idempotent.
-- ============================================================

-- Postgres slugify mirroring the app's (strips RO diacritics, lowercases).
create or replace function public.slugify_ro(input text)
returns text language sql immutable as $$
  select trim(both '-' from regexp_replace(
    translate(lower(coalesce(input, '')),
      'ăâîșțşţáàäéèëíìïóòöúùü',
      'aaiststaaaeeeiiiooouuu'),
    '[^a-z0-9]+', '-', 'g'));
$$;

create or replace function public.web_profiles_autoslug()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  base text;
  candidate text;
begin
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

revoke execute on function public.web_profiles_autoslug() from anon, authenticated, public;

drop trigger if exists trg_web_profiles_autoslug on public.web_profiles;
create trigger trg_web_profiles_autoslug
  before insert or update on public.web_profiles
  for each row execute procedure public.web_profiles_autoslug();

-- Backfill: existing profiles that have a name but no slug (e.g. mobile accounts).
update public.web_profiles set updated_at = now()
where (slug is null or slug = '') and coalesce(display_name, '') <> '';
