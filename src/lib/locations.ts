import { createClient } from "@/lib/supabase/server";
import { locationSlug, locationLabel, slugify } from "@/lib/trades";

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
  // Aggregate all Bucharest pros (any sector) under a single "București" entry,
  // so the city page is discoverable even when pros only picked a sector.
  const bucCount = rows.filter((r) => slugify(r.county ?? "") === "bucuresti").length;
  if (bucCount > 0) {
    map.set("bucuresti-bucuresti", {
      slug: "bucuresti-bucuresti",
      city: "București",
      county: "București",
      label: "București",
      count: bucCount,
    });
  }

  return [...map.values()].sort(
    (a, b) => b.count - a.count || a.label.localeCompare(b.label)
  );
}
