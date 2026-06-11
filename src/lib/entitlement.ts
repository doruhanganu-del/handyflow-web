import { createClient } from "@/lib/supabase/server";

/**
 * Unified paid-membership entitlement (mobile app + web directory share it).
 *
 * Mobile membership lives in `public.profiles`:
 *   - pro     -> is_premium = true (paid monthly, unlimited)
 *   - trial   -> subscription_type = 'trial', unlimited for 30 days from trial_start_date
 *   - testing -> subscription_type = 'testing' (free for life)
 * Web membership lives in `user_meta` (is_pro / is_lifetime_tester / trial_ends_at),
 * set by the Stripe/RevenueCat webhook. The entitlement is the UNION of both, so a
 * subscription bought through EITHER channel unlocks everywhere.
 */
export interface Entitlement {
  /** True if the user has unlimited access through any channel (mobile or web). */
  isPremium: boolean;
  webIsPro: boolean;
  appIsPremium: boolean;
  isLifetimeTester: boolean;
  trialActive: boolean;
}

const MOBILE_TRIAL_DAYS = 30;

export interface MobileProfile {
  is_premium?: boolean | null;
  subscription_type?: string | null;
  trial_start_date?: string | null;
}

/** Resolve the mobile app's membership from a `profiles` row (pro / testing / active trial). */
export function mobilePremium(p: MobileProfile | null | undefined): boolean {
  if (!p) return false;
  if (p.is_premium === true) return true;
  if (p.subscription_type === "testing") return true;
  if (p.subscription_type === "trial" && p.trial_start_date) {
    const end = new Date(p.trial_start_date).getTime() + MOBILE_TRIAL_DAYS * 86_400_000;
    return end > Date.now();
  }
  return false;
}

export function computeEntitlement(input: {
  webIsPro?: boolean | null;
  appIsPremium?: boolean | null;
  isLifetimeTester?: boolean | null;
  trialEndsAt?: string | null;
}): Entitlement {
  const webIsPro = Boolean(input.webIsPro);
  const appIsPremium = Boolean(input.appIsPremium);
  const isLifetimeTester = Boolean(input.isLifetimeTester);
  const trialActive = Boolean(
    input.trialEndsAt && new Date(input.trialEndsAt).getTime() > Date.now()
  );
  return {
    webIsPro,
    appIsPremium,
    isLifetimeTester,
    trialActive,
    isPremium: webIsPro || appIsPremium || isLifetimeTester || trialActive,
  };
}

/** Resolve the unified entitlement for a user, reading both platforms' tables. */
export async function getEntitlement(userId: string): Promise<Entitlement> {
  const supabase = await createClient();

  const [{ data: meta }, { data: profile }] = await Promise.all([
    supabase
      .from("user_meta")
      .select("is_pro, is_lifetime_tester, trial_ends_at")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("profiles")
      .select("is_premium, subscription_type, trial_start_date")
      .eq("id", userId)
      .maybeSingle(),
  ]);

  return computeEntitlement({
    webIsPro: meta?.is_pro,
    appIsPremium: mobilePremium(profile as MobileProfile | null),
    isLifetimeTester: meta?.is_lifetime_tester,
    trialEndsAt: meta?.trial_ends_at,
  });
}
