import { createClient } from "@/lib/supabase/server";

/**
 * Unified paid-membership entitlement.
 *
 * HandyFlow sells a SINGLE paid membership that unlocks "Premium" on the web
 * directory AND "PRO" in the mobile app. The two platforms historically stored
 * state in different tables:
 *   - web:    `user_meta.is_pro`        (set by the Stripe webhook)
 *   - mobile: `profiles.is_premium`     (set by the mobile purchase flow)
 *
 * We treat the entitlement as the UNION of both, so a purchase made through
 * either channel grants access everywhere. Web purchases additionally mirror
 * into `profiles.is_premium` (see the Stripe webhook) so the mobile app unlocks
 * without any code change on its side.
 */
export interface Entitlement {
  /** True if the user has an active paid membership (or trial) through any channel. */
  isPremium: boolean;
  webIsPro: boolean;
  appIsPremium: boolean;
  isLifetimeTester: boolean;
  trialActive: boolean;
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
      .select("is_premium")
      .eq("id", userId)
      .maybeSingle(),
  ]);

  return computeEntitlement({
    webIsPro: meta?.is_pro,
    appIsPremium: (profile as { is_premium?: boolean } | null)?.is_premium,
    isLifetimeTester: meta?.is_lifetime_tester,
    trialEndsAt: meta?.trial_ends_at,
  });
}
