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
 * Distinct localities that currently have listings — both registered pros
 * (web_profiles) AND unclaimed OSM listings (directory_listings). Sorted by most
 * listings first. Used by the /locatii-meseriasi index and homepage carousel.
 */
export async function getPopulatedLocalities(): Promise<PopulatedLocality[]> {
  const supabase = await createClient();
  const [{ data: profData }, { data: listData }] = await Promise.all([
    supabase
      .from("web_profiles")
      .select("city, county")
      .eq("is_trade_public", true)
      .neq("slug", null)
      .neq("display_name", "")
      .limit(2000),
    supabase
      .from("directory_listings")
      .select("city, county, location_slug")
      .eq("hidden", false)
      .not("location_slug", "is", null)
      .limit(2000),
  ]);

  const profRows = (profData ?? []) as { city: string | null; county: string | null }[];
  const listRows = (listData ?? []) as { city: string | null; county: string | null; location_slug: string }[];

  const map = new Map<string, PopulatedLocality>();
  const add = (slug: string | null, city: string | null, county: string | null) => {
    if (!slug || !city) return;
    const existing = map.get(slug);
    if (existing) existing.count++;
    else map.set(slug, { slug, city, county: county ?? "", label: locationLabel(county, city), count: 1 });
  };

  for (const r of profRows) add(locationSlug(r.county, r.city), r.city, r.county);
  for (const r of listRows) add(r.location_slug, r.city, r.county);

  // Aggregate all Bucharest entries (any sector) under one "București" entry.
  const bucCount = [...profRows, ...listRows].filter((r) => slugify(r.county ?? "") === "bucuresti").length;
  if (bucCount > 0) {
    map.set("bucuresti-bucuresti", {
      slug: "bucuresti-bucuresti",
      city: "București",
      county: "București",
      label: "București",
      count: bucCount,
    });
  }

  return [...map.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}
