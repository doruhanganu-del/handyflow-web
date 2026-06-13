import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getEntitlement } from "@/lib/entitlement";
import { getManagementInfo } from "@/lib/revenuecat";

export type SubscriptionState =
  | "lifetime"
  | "renewing"
  | "cancelled_active"
  | "trial"
  | "active"
  | "none";

/** Combined subscription status for the signed-in user (RevenueCat + DB flags). */
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [ent, info, metaRes] = await Promise.all([
    getEntitlement(user.id),
    getManagementInfo(user.id).catch(() => null),
    supabase.from("user_meta").select("trial_ends_at").eq("user_id", user.id).maybeSingle(),
  ]);
  const trialEnds = (metaRes.data as { trial_ends_at?: string | null } | null)?.trial_ends_at ?? null;

  let state: SubscriptionState = "none";
  let expiresDate: string | null = null;
  let trialEndsAt: string | null = null;

  if (ent.isLifetimeTester) state = "lifetime";
  else if (info?.willRenew) {
    state = "renewing";
    expiresDate = info.expiresDate;
  } else if (info?.active) {
    state = "cancelled_active";
    expiresDate = info.expiresDate;
  } else if (ent.trialActive) {
    state = "trial";
    trialEndsAt = trialEnds;
  } else if (ent.isPremium) {
    state = "active";
  }

  return NextResponse.json({
    state,
    expiresDate,
    trialEndsAt,
    store: info?.store ?? null,
    managementUrl: info?.managementUrl ?? null,
  });
}
