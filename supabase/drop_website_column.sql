-- ============================================================
-- HandyFlow — Permanently remove the "website" field from profiles
-- HandyFlow is not a backlinks platform and does not promote tradespeople's
-- own sites. Run AFTER the web code that references website is deployed and
-- after the sync triggers were recreated without website (profile_sync_company_name.sql).
-- ============================================================
alter table public.web_profiles drop column if exists website;
alter table public.web_profiles drop column if exists is_website_public;
alter table public.profiles     drop column if exists website;
alter table public.profiles     drop column if exists is_website_public;
