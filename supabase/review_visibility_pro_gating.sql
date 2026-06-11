-- ============================================================
-- HandyFlow — Review visibility & moderation gated on Pro membership
-- Run in the Supabase SQL editor (project inzoqaexmgtkwzkayqhb).
-- Idempotent: safe to re-run.
--
-- Product rule:
--   * Only Pro (Premium) professionals can MODERATE reviews.
--   * A free professional's reviews are auto-approved on insert but are NOT
--     visible on their public profile while they are free.
--   * When they upgrade to Pro, their accumulated reviews become visible
--     instantly (no manual moderation needed). New reviews received while Pro
--     arrive as 'pending' so the Pro user can moderate them.
--
-- Enforced at the DATA layer (RLS + trigger), not just the UI.
-- ============================================================

-- ---------- Unified Pro/Premium check ----------
-- Web Pro status lives in user_meta. (Note: this DB's public.profiles has no
-- is_premium column — the mobile-mirror path in lib/entitlement.ts is a no-op
-- here — so we read user_meta only, which is the effective source of truth.)
-- SECURITY DEFINER so it can read user_meta regardless of caller.
create or replace function public.is_professional_premium(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select coalesce(um.is_pro, false)
            or coalesce(um.is_lifetime_tester, false)
            or (um.trial_ends_at is not null and um.trial_ends_at > now())
     from public.user_meta um
     where um.user_id = p_user_id),
    false);
$$;

revoke execute on function public.is_professional_premium(uuid) from public;
grant  execute on function public.is_professional_premium(uuid) to anon, authenticated, service_role;

-- ---------- Initial status: free -> approved (hidden), Pro -> pending ----------
-- Authoritative: overrides whatever status the client sends.
create or replace function public.reviews_set_initial_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.status := case
    when public.is_professional_premium(new.professional_user_id) then 'pending'
    else 'approved'
  end;
  return new;
end;
$$;

revoke execute on function public.reviews_set_initial_status() from anon, authenticated, public;

drop trigger if exists trg_reviews_set_initial_status on public.reviews;
create trigger trg_reviews_set_initial_status
  before insert on public.reviews
  for each row execute procedure public.reviews_set_initial_status();

-- ---------- RLS: insert no longer pins status (trigger owns it) ----------
-- NOTE: run AFTER client_features.sql, which replaces the old anonymous
-- `reviews_public_insert` with the hire-gated `reviews_client_insert`. We drop
-- only the status pin so the BEFORE INSERT trigger is the sole status authority;
-- the client-account + hire gating stays intact.
alter policy reviews_client_insert on public.reviews
  with check (
    client_user_id = auth.uid()
    and exists (
      select 1 from public.hires h
      where h.client_user_id = auth.uid()
        and h.professional_user_id = reviews.professional_user_id
    )
  );

-- ---------- RLS: public can read approved reviews ONLY for Pro professionals ----------
alter policy reviews_public_read_approved on public.reviews
  using (status = 'approved' and public.is_professional_premium(professional_user_id));

-- ---------- RLS: only Pro owners may moderate (update) their reviews ----------
alter policy reviews_owner_update on public.reviews
  using      (auth.uid() = professional_user_id and public.is_professional_premium(auth.uid()))
  with check (auth.uid() = professional_user_id and public.is_professional_premium(auth.uid()));
