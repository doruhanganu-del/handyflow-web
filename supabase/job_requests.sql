-- ============================================================
-- HandyFlow Web — Job requests (cereri de lucrări de la clienți)
-- Run in the Supabase SQL editor. Idempotent. Does NOT touch mobile `profiles`.
--
-- Adds:
--   * web_profiles.notification_email  — where lead emails are delivered
--   * job_requests                     — every request submitted from the modal
--   * web_pro_emails(uuid[])           — resolves recipients' delivery emails
-- ============================================================

-- ---------- Lead delivery address on the professional's profile ----------
-- Editable by the professional in the dashboard. When empty, the API falls
-- back to the account email (auth.users.email) via web_pro_emails().
alter table public.web_profiles
  add column if not exists notification_email text;

-- ---------- Client work requests ----------
create table if not exists public.job_requests (
  id            uuid primary key default uuid_generate_v4(),
  city          text not null,
  county        text not null,
  location_slug text not null,                 -- slugify(county-city), matches directory
  property_type text not null,                 -- apartament | casa | spatiu-comercial | hala-industriala | teren | altele
  trades        text[] not null default '{}',  -- one or more TRADE_LABELS slugs
  size_band     text not null,                 -- 15-30 | 31-50 | 51-100 | 101-200 | 201-500 | 500+
  title         text,
  description   text,
  budget        text,
  urgency       text,                          -- urgent | 1-saptamana | 1-luna | flexibil
  email         text not null,
  phone         text not null,
  photo_urls    text[] not null default '{}',
  consent       boolean not null default false,
  matched_count integer not null default 0,    -- how many pros were emailed
  created_at    timestamptz not null default now()
);
create index if not exists idx_job_requests_location on public.job_requests(location_slug);
create index if not exists idx_job_requests_created  on public.job_requests(created_at desc);

-- RLS on, with NO public policies: anon/authenticated clients can neither read
-- nor write directly. All access goes through the service-role API route, which
-- bypasses RLS. This keeps clients' contact data private.
alter table public.job_requests enable row level security;

-- ---------- Recipient email resolver ----------
-- SECURITY DEFINER so it can read auth.users. Returns, for each given pro,
-- the lead delivery address: notification_email when set, else the login email.
create or replace function public.web_pro_emails(p_ids uuid[])
returns table(user_id uuid, email text)
language sql
security definer
set search_path = public, auth
as $$
  select wp.user_id,
         coalesce(nullif(btrim(wp.notification_email), ''), u.email) as email
  from public.web_profiles wp
  join auth.users u on u.id = wp.user_id
  where wp.user_id = any(p_ids)
    and coalesce(nullif(btrim(wp.notification_email), ''), u.email) is not null;
$$;

-- Only the service role (API) may call it — never the browser.
revoke all on function public.web_pro_emails(uuid[]) from public, anon, authenticated;
