import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";
import { getAllPostSlugs } from "@/lib/wordpress";
import { INDEX_TRADES, locationSlug } from "@/lib/trades";
import { getPopulatedLocalities } from "@/lib/locations";

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://handyflow.ro";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/meseriasi`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/locatii-meseriasi`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/profesionisti`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
  ];

  // One landing page per trade.
  const tradeRoutes: MetadataRoute.Sitemap = INDEX_TRADES.map((t) => ({
    url: `${SITE_URL}/meseriasi/${t.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  // Public profiles + trade/location combinations derived from them.
  let profileRoutes: MetadataRoute.Sitemap = [];
  const tradeLocationRoutes: MetadataRoute.Sitemap = [];
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("web_profiles")
      .select("slug, trade, county, city, updated_at")
      .eq("is_trade_public", true)
      .neq("slug", null)
      .neq("display_name", "");

    const rows = (data ?? []) as {
      slug: string | null;
      trade: string;
      county: string | null;
      city: string | null;
      updated_at: string | null;
    }[];

    profileRoutes = rows
      .filter((p) => Boolean(p.slug))
      .map((p) => ({
        url: `${SITE_URL}/meseriasi/profil/${p.slug}`,
        lastModified: p.updated_at ? new Date(p.updated_at) : now,
        changeFrequency: "weekly",
        priority: 0.6,
      }));

    const seen = new Set<string>();
    for (const p of rows) {
      const loc = locationSlug(p.county, p.city);
      if (!loc) continue;
      const key = `${p.trade}/${loc}`;
      if (seen.has(key)) continue;
      seen.add(key);
      tradeLocationRoutes.push({
        url: `${SITE_URL}/meseriasi/${key}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.6,
      });
    }
  } catch {
    // If Supabase is unreachable at build time, still emit the rest of the sitemap.
  }

  // Blog posts from WordPress.
  let postRoutes: MetadataRoute.Sitemap = [];
  try {
    const slugs = await getAllPostSlugs();
    postRoutes = slugs.map(({ slug, modified }) => ({
      url: `${SITE_URL}/blog/${slug}`,
      lastModified: new Date(modified),
      changeFrequency: "monthly",
      priority: 0.5,
    }));
  } catch {
    // WordPress unreachable — skip post routes rather than failing the build.
  }

  // Populated locality pages (/locatii-meseriasi/<slug>).
  let localityRoutes: MetadataRoute.Sitemap = [];
  try {
    const locs = await getPopulatedLocalities();
    localityRoutes = locs.map((l) => ({
      url: `${SITE_URL}/locatii-meseriasi/${l.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.6,
    }));
  } catch {
    // Supabase unreachable — skip rather than failing the sitemap.
  }

  return [
    ...staticRoutes,
    ...tradeRoutes,
    ...tradeLocationRoutes,
    ...localityRoutes,
    ...profileRoutes,
    ...postRoutes,
  ];
}
