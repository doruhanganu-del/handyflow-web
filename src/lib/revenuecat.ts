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
  product_identifier?: string;
}

interface RCSubscription {
  store?: string; // "app_store" | "play_store" | "stripe" | "rc_billing" | ...
  expires_date?: string | null;
  unsubscribe_detected_at?: string | null; // set once the user cancelled (won't renew)
}

interface RCSubscriberResponse {
  subscriber?: {
    management_url?: string | null;
    entitlements?: Record<string, RCEntitlement>;
    subscriptions?: Record<string, RCSubscription>;
  };
}

export interface ManagementInfo {
  active: boolean;
  /** Active AND still auto-renewing (i.e. not yet cancelled) — recurring billing in effect. */
  willRenew: boolean;
  managementUrl: string | null;
  store: string | null; // where the active subscription lives
  expiresDate: string | null;
}

/**
 * Resolve how the user manages/cancels their subscription. RevenueCat returns a
 * store-aware `management_url`: for App Store / Play Store subscriptions it points
 * to the store's subscription settings (the ONLY place those can be cancelled);
 * for web (Stripe / RevenueCat Billing) it points to the billing portal.
 */
export async function getManagementInfo(appUserId: string): Promise<ManagementInfo> {
  const empty: ManagementInfo = { active: false, willRenew: false, managementUrl: null, store: null, expiresDate: null };
  if (!SECRET_API_KEY) return empty;

  const res = await fetch(
    `https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(appUserId)}`,
    { headers: { Authorization: `Bearer ${SECRET_API_KEY}`, Accept: "application/json" }, cache: "no-store" }
  );
  if (!res.ok) return empty;

  const data = (await res.json()) as RCSubscriberResponse;
  const sub = data.subscriber;
  if (!sub) return empty;

  const ent = sub.entitlements?.[ENTITLEMENT_ID];
  const active = ent ? !ent.expires_date || new Date(ent.expires_date).getTime() > Date.now() : false;
  const prod = ent?.product_identifier;
  const activeSub = prod ? sub.subscriptions?.[prod] : undefined;
  const willRenew = active && !!activeSub && !activeSub.unsubscribe_detected_at;

  return {
    active,
    willRenew,
    managementUrl: sub.management_url ?? null,
    store: activeSub?.store ?? null,
    expiresDate: ent?.expires_date ?? null,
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
