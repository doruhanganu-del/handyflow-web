import { createClient } from "@/lib/supabase/server";
import { locationSlug, locationLabel } from "@/lib/trades";

export interface PopulatedLocality {
  slug: string;          // "judet-localitate"
  city: string;
  county: string;
  label: string;         // "Oraș, Județ"
  count: number;         // number of public pros there
}

/**
 * Distinct localities that currently have public professionals, derived from
 * web_profiles (free-text city/county slugified the same way as the routes).
 * Sorted by most professionals first. Used by the /locatii-meseriasi index and
 * the homepage localities carousel.
 */
export async function getPopulatedLocalities(): Promise<PopulatedLocality[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("web_profiles")
    .select("city, county")
    .eq("is_trade_public", true)
    .neq("slug", null)
    .neq("display_name", "")
    .limit(2000);

  const rows = (data ?? []) as { city: string | null; county: string | null }[];
  const map = new Map<string, PopulatedLocality>();
  for (const r of rows) {
    const slug = locationSlug(r.county, r.city);
    if (!slug || !r.city) continue;
    const existing = map.get(slug);
    if (existing) existing.count++;
    else
      map.set(slug, {
        slug,
        city: r.city,
        county: r.county ?? "",
        label: locationLabel(r.county, r.city),
        count: 1,
      });
  }
  return [...map.values()].sort(
    (a, b) => b.count - a.count || a.label.localeCompare(b.label)
  );
}
