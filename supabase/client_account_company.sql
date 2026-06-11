-- ============================================================
-- HandyFlow — Client accounts: optional company field
-- Simple client profiles need only name + optional company.
-- Idempotent.
-- ============================================================
alter table public.web_profiles add column if not exists company text;
