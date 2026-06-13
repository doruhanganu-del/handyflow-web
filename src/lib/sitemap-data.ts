import { createClient } from "@/lib/supabase/server";
import { getAllPostSlugs, getCategories } from "@/lib/wordpress";
import { INDEX_TRADES, locationSlug } from "@/lib/trades";
import { getPopulatedLocalities } from "@/lib/locations";

export const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL ?? "https://www.handyflow.ro").replace(/\/$/, "");

export interface SitemapEntry {
  url: string;
  lastModified?: Date;
  changeFrequency?: string;
  priority?: number;
}

/** Child sitemaps that make up the index. */
export const SITEMAP_IDS = ["main", "trades", "locations", "profiles", "blog"] as const;

export async function sitemapEntries(id: string, now = new Date()): Promise<SitemapEntry[]> {
  switch (id) {
    case "main": return mainRoutes(now);
    case "trades": return tradeRoutes(now);
    case "locations": return locationRoutes(now);
    case "profiles": return profileRoutes(now);
    case "blog": return blogRoutes(now);
    default: return [];
  }
}

function mainRoutes(now: Date): SitemapEntry[] {
  return [
    { url: SITE_URL, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/meseriasi`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/locatii-meseriasi`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/profesionisti`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/termeni`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/confidentialitate`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/cookies`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];
}

function tradeRoutes(now: Date): SitemapEntry[] {
  return INDEX_TRADES.map((t) => ({
    url: `${SITE_URL}/meseriasi/${t.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));
}

async function locationRoutes(now: Date): Promise<SitemapEntry[]> {
  const routes: SitemapEntry[] = [];
  try {
    const locs = await getPopulatedLocalities();
    for (const l of locs) {
      routes.push({ url: `${SITE_URL}/locatii-meseriasi/${l.slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.6 });
    }
  } catch { /* skip */ }

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("web_profiles")
      .select("trade, county, city")
      .eq("is_trade_public", true)
      .neq("slug", null)
      .neq("display_name", "");
    const rows = (data ?? []) as { trade: string; county: string | null; city: string | null }[];
    const seen = new Set<string>();
    for (const p of rows) {
      const loc = locationSlug(p.county, p.city);
      if (!loc) continue;
      const key = `${p.trade}/${loc}`;
      if (seen.has(key)) continue;
      seen.add(key);
      routes.push({ url: `${SITE_URL}/meseriasi/${key}`, lastModified: now, changeFrequency: "weekly", priority: 0.6 });
    }
  } catch { /* skip */ }

  return routes;
}

async function profileRoutes(now: Date): Promise<SitemapEntry[]> {
  const routes: SitemapEntry[] = [];
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("web_profiles")
      .select("slug, updated_at")
      .eq("is_trade_public", true)
      .neq("slug", null)
      .neq("display_name", "");
    const rows = (data ?? []) as { slug: string | null; updated_at: string | null }[];
    for (const p of rows) {
      if (!p.slug) continue;
      routes.push({ url: `${SITE_URL}/meseriasi/profil/${p.slug}`, lastModified: p.updated_at ? new Date(p.updated_at) : now, changeFrequency: "weekly", priority: 0.6 });
    }
  } catch { /* skip */ }

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("directory_listings")
      .select("slug, updated_at")
      .eq("hidden", false)
      .not("slug", "is", null);
    const rows = (data ?? []) as { slug: string | null; updated_at: string | null }[];
    for (const l of rows) {
      if (!l.slug) continue;
      routes.push({ url: `${SITE_URL}/meseriasi/firma/${l.slug}`, lastModified: l.updated_at ? new Date(l.updated_at) : now, changeFrequency: "monthly", priority: 0.4 });
    }
  } catch { /* skip */ }

  return routes;
}

async function blogRoutes(now: Date): Promise<SitemapEntry[]> {
  const routes: SitemapEntry[] = [];
  try {
    const slugs = await getAllPostSlugs();
    for (const { slug, modified } of slugs) {
      routes.push({ url: `${SITE_URL}/blog/${slug}`, lastModified: new Date(modified), changeFrequency: "monthly", priority: 0.5 });
    }
  } catch { /* skip */ }

  try {
    const cats = await getCategories();
    for (const c of cats) {
      routes.push({ url: `${SITE_URL}/blog?categorie=${c.slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.4 });
    }
  } catch { /* skip */ }

  return routes;
}
