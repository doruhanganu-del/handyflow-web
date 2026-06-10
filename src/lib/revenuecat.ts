/**
 * RevenueCat Web Billing integration (server-side helpers).
 *
 * The site sells the unified membership through RevenueCat Web Purchase Links
 * (hosted checkout at pay.rev.cat). The Supabase user id is passed as the
 * RevenueCat `app_user_id`, so a single RevenueCat customer spans web + mobile.
 * Entitlement state is synced into Supabase by the RevenueCat webhook
 * (`/api/revenuecat/webhook`), which calls the REST API below to read the
 * authoritative entitlement after each event.
 *
 * IMPORTANT: the mobile app MUST identify the RevenueCat customer with the same
 * Supabase user id (Purchases.logIn(supabaseUserId)) for the unification to work.
 */

const PURCHASE_LINK_BASE = process.env.NEXT_PUBLIC_REVENUECAT_PURCHASE_LINK;
const SECRET_API_KEY = process.env.REVENUECAT_SECRET_API_KEY;
const ENTITLEMENT_ID = process.env.REVENUECAT_ENTITLEMENT_ID ?? "premium";

export type Currency = "RON" | "EUR" | "GBP";

/**
 * Build a RevenueCat Web Purchase Link for a user.
 * Format: https://pay.rev.cat/<token>/<url-encoded app_user_id>
 */
export function buildPurchaseLink(
  appUserId: string,
  opts: { email?: string | null; currency?: Currency; redirectUrl?: string } = {}
): string {
  if (!PURCHASE_LINK_BASE) {
    throw new Error("NEXT_PUBLIC_REVENUECAT_PURCHASE_LINK is not configured.");
  }
  const base = PURCHASE_LINK_BASE.replace(/\/+$/, "");
  const url = new URL(`${base}/${encodeURIComponent(appUserId)}`);
  if (opts.email) url.searchParams.set("email", opts.email);
  if (opts.currency) url.searchParams.set("currency", opts.currency);
  if (opts.redirectUrl) url.searchParams.set("redirect_url", opts.redirectUrl);
  return url.toString();
}

interface RCEntitlement {
  expires_date: string | null; // ISO; null = lifetime
}

interface RCSubscriberResponse {
  subscriber?: {
    entitlements?: Record<string, RCEntitlement>;
  };
}

/**
 * Read the authoritative entitlement for a customer from RevenueCat's REST API.
 * Returns true if the configured entitlement is currently active.
 */
export async function hasActiveEntitlement(appUserId: string): Promise<boolean> {
  if (!SECRET_API_KEY) {
    throw new Error("REVENUECAT_SECRET_API_KEY is not configured.");
  }

  const res = await fetch(
    `https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(appUserId)}`,
    {
      headers: { Authorization: `Bearer ${SECRET_API_KEY}`, Accept: "application/json" },
      cache: "no-store",
    }
  );

  if (!res.ok) return false;

  const data = (await res.json()) as RCSubscriberResponse;
  const ent = data.subscriber?.entitlements?.[ENTITLEMENT_ID];
  if (!ent) return false;
  if (!ent.expires_date) return true; // non-expiring entitlement
  return new Date(ent.expires_date).getTime() > Date.now();
}
