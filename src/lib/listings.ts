import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/trades";
import type { DirectoryListing } from "@/components/site/ListingCard";

const COLS = "id, slug, name, trade, trades, city, county, location_slug, phone, website";

/** Unclaimed listings (directory_listings) for a trade. */
export async function getListingsByTrade(trade: string): Promise<DirectoryListing[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("directory_listings")
      .select(COLS)
      .or(`trade.eq.${trade},trades.cs.{${trade}}`)
      .eq("hidden", false)
      .order("name")
      .limit(200);
    return (data ?? []) as DirectoryListing[];
  } catch {
    return [];
  }
}

/**
 * Number of public professionals + unclaimed listings per trade slug (a pro/
 * listing with multiple trades counts once for each). Used for the "N meseriași"
 * counter on trade cards. Returns {} on failure so callers degrade gracefully.
 */
export async function getTradeCounts(): Promise<Record<string, number>> {
  try {
    const supabase = await createClient();
    const [{ data: profData }, { data: listData }] = await Promise.all([
      supabase
        .from("web_profiles")
        .select("trade, trades")
        .eq("is_trade_public", true)
        .neq("slug", null)
        .neq("display_name", "")
        .limit(5000),
      supabase.from("directory_listings").select("trade, trades").eq("hidden", false).limit(5000),
    ]);
    const counts: Record<string, number> = {};
    const add = (trade: string | null, trades: string[] | null) => {
      const set = new Set<string>();
      if (trade) set.add(trade);
      for (const t of trades ?? []) if (t) set.add(t);
      for (const slug of set) counts[slug] = (counts[slug] ?? 0) + 1;
    };
    for (const r of (profData ?? []) as { trade: string | null; trades: string[] | null }[]) add(r.trade, r.trades);
    for (const r of (listData ?? []) as { trade: string | null; trades: string[] | null }[]) add(r.trade, r.trades);
    return counts;
  } catch {
    return {};
  }
}

/** Unclaimed listings for a location slug. București aggregates its sectors. */
export async function getListingsByLocation(location: string): Promise<DirectoryListing[]> {
  try {
    const supabase = await createClient();
    const query = supabase.from("directory_listings").select(COLS).eq("hidden", false).limit(200);
    const { data } =
      location === "bucuresti-bucuresti"
        ? await query.eq("county", "București")
        : await query.eq("location_slug", location);
    return (data ?? []) as DirectoryListing[];
  } catch {
    return [];
  }
}

/** Unclaimed listings for a trade in a specific location. */
export async function getListingsByTradeLocation(
  trade: string,
  location: string
): Promise<DirectoryListing[]> {
  const all = await getListingsByTrade(trade);
  return all.filter((l) => {
    if (location === "bucuresti-bucuresti") return slugify(l.county ?? "") === "bucuresti";
    return (l as { location_slug?: string | null }).location_slug === location;
  });
}
