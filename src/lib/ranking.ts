import { createClient } from "@/lib/supabase/server";
import { computeEntitlement, mobilePremium, type MobileProfile } from "@/lib/entitlement";

interface HasUser {
  user_id: string;
}

/**
 * Order directory profiles with paid/active members (PRO, trial, testing, lifetime)
 * first — they are promoted above free pros. Membership is computed at read time
 * from user_meta + profiles, so trials that have expired correctly drop to "free".
 * Returns the sorted list plus the set of promoted user_ids (for the PRO badge).
 */
export async function rankByMembership<T extends HasUser>(
  profiles: T[]
): Promise<{ sorted: T[]; promoted: Set<string> }> {
  const promoted = new Set<string>();
  const ids = profiles.map((p) => p.user_id).filter(Boolean);
  if (ids.length === 0) return { sorted: profiles, promoted };

  try {
    const supabase = await createClient();
    const [{ data: metas }, { data: mobs }] = await Promise.all([
      supabase.from("user_meta").select("user_id, is_pro, is_lifetime_tester, trial_ends_at").in("user_id", ids),
      supabase.from("profiles").select("id, is_premium, subscription_type, trial_start_date").in("id", ids),
    ]);

    const metaById = new Map(
      (metas ?? []).map((m: { user_id: string }) => [m.user_id, m as Record<string, unknown>])
    );
    const mobById = new Map(
      (mobs ?? []).map((m: { id: string }) => [m.id, m as Record<string, unknown>])
    );

    for (const id of ids) {
      const meta = metaById.get(id);
      const ent = computeEntitlement({
        webIsPro: meta?.is_pro as boolean | undefined,
        appIsPremium: mobilePremium(mobById.get(id) as MobileProfile | undefined),
        isLifetimeTester: meta?.is_lifetime_tester as boolean | undefined,
        trialEndsAt: meta?.trial_ends_at as string | undefined,
      });
      if (ent.isPremium) promoted.add(id);
    }
  } catch {
    return { sorted: profiles, promoted };
  }

  // Stable sort (V8): promoted first, original order preserved within each group.
  const sorted = [...profiles].sort(
    (a, b) => (promoted.has(b.user_id) ? 1 : 0) - (promoted.has(a.user_id) ? 1 : 0)
  );
  return { sorted, promoted };
}
