-- ============================================================
-- HandyFlow — Unify mobile + web premium entitlement
-- The mobile app stores membership in public.profiles:
--   * pro     -> is_premium = true (paid monthly, unlimited)
--   * trial   -> subscription_type = 'trial', unlimited for 30 days from trial_start_date
--   * testing -> subscription_type = 'testing' (free for life)
-- All three grant unlimited access. is_professional_premium() (used by the
-- review-visibility RLS) now considers BOTH user_meta (web) and profiles (mobile).
-- Idempotent.
-- ============================================================
create or replace function public.is_professional_premium(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    -- Web membership (user_meta)
    coalesce(
      (select coalesce(um.is_pro, false)
              or coalesce(um.is_lifetime_tester, false)
              or (um.trial_ends_at is not null and um.trial_ends_at > now())
       from public.user_meta um
       where um.user_id = p_user_id),
      false)
    or
    -- Mobile membership (profiles): pro / testing / active trial
    coalesce(
      (select p.is_premium = true
              or p.subscription_type = 'testing'
              or (p.subscription_type = 'trial'
                  and p.trial_start_date is not null
                  and p.trial_start_date + interval '30 days' > now())
       from public.profiles p
       where p.id = p_user_id),
      false);
$$;
