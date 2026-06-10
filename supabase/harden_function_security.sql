-- ============================================================
-- HandyFlow — Function security hardening
-- Run in the Supabase SQL editor (project inzoqaexmgtkwzkayqhb).
-- Idempotent: safe to re-run.
--
-- Fixes Supabase security advisors:
--   * anon / authenticated can execute SECURITY DEFINER functions via REST
--   * function search_path is mutable
--
-- Supabase grants EXECUTE to `anon` and `authenticated` explicitly (not via
-- PUBLIC), so they must be revoked by name. `service_role` keeps access.
-- Pinning search_path closes the mutable-search_path attack. `public` is
-- used (not '') because not every function body fully qualifies its refs.
-- ============================================================

-- ---------- Counters + pricebook seed: called by the mobile app as `authenticated`.
-- Close anonymous access; keep authenticated.
revoke execute on function public.increment_quote_count(uuid)        from anon;
revoke execute on function public.increment_contract_count(uuid)     from anon;
revoke execute on function public.seed_pricebook(uuid, text)         from anon;
alter  function public.increment_quote_count(uuid)        set search_path = public;
alter  function public.increment_contract_count(uuid)     set search_path = public;
alter  function public.seed_pricebook(uuid, text)         set search_path = public;

-- ---------- Trigger / maintenance functions: no client role should call these directly.
revoke execute on function public.handle_new_user()   from anon, authenticated;
revoke execute on function public.set_updated_at()    from anon, authenticated;
revoke execute on function public.rls_auto_enable()   from anon, authenticated;
alter  function public.handle_new_user()   set search_path = public;
alter  function public.set_updated_at()    set search_path = public;
alter  function public.rls_auto_enable()   set search_path = public;
