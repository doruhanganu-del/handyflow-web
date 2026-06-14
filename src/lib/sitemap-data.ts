import { createClient } from "@/lib/supabase/server";
import { getAllPostSlugs, getCategories, getTags, getAuthors, getPosts } from "@/lib/wordpress";
import { INDEX_TRADES, locationSlug } from "@/lib/trades";
import { getPopulatedLocalities } from "@/lib/locations";

export const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL ?? "https://www.handyflow.ro").replace(/\/$/, "");

export interface SitemapEntry {
  url: string;
  lastModified?: Date;
  changeFrequency?: string;
  priority?: number;
}

/** A page plus the media (images/videos) it contains, for media sitemaps. */
export interface ImageSitemapEntry {
  url: string;
  images: string[];
}
export interface VideoSitemapEntry {
  url: string;
  videos: { thumbnail: string; title: string; description: string; contentUrl?: string; playerUrl?: string }[];
}

/** Child sitemaps that make up the index. */
export const SITEMAP_IDS = ["main", "trades", "locations", "profiles", "blog", "authors", "categories", "tags", "images", "videos"] as const;

export async function sitemapEntries(id: string, now = new Date()): Promise<SitemapEntry[]> {
  switch (id) {
    case "main": return mainRoutes(now);
    case "trades": return tradeRoutes(now);
    case "locations": return locationRoutes(now);
    case "profiles": return profileRoutes(now);
    case "blog": return blogRoutes(now);
    case "authors": return authorRoutes(now);
    case "categories": return categoryRoutes(now);
    case "tags": return tagRoutes(now);
    default: return [];
  }
}

async function authorRoutes(now: Date): Promise<SitemapEntry[]> {
  try {
    const authors = await getAuthors();
    return authors
      .filter((a) => a.slug)
      .map((a) => ({ url: `${SITE_URL}/blog/autor/${a.slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.4 }));
  } catch {
    return [];
  }
}

async function categoryRoutes(now: Date): Promise<SitemapEntry[]> {
  try {
    const cats = await getCategories();
    return cats.map((c) => ({ url: `${SITE_URL}/blog-category/${c.slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.4 }));
  } catch {
    return [];
  }
}

async function tagRoutes(now: Date): Promise<SitemapEntry[]> {
  try {
    const tags = await getTags();
    return tags.map((t) => ({ url: `${SITE_URL}/blog-tag/${t.slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.3 }));
  } catch {
    return [];
  }
}

function mainRoutes(now: Date): SitemapEntry[] {
  return [
    { url: SITE_URL, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/meseriasi`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/locatii-meseriasi`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/profesionisti`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/despre-noi`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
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
  return routes;
}

/* --------------------------------- Media sitemaps --------------------------------- */

/** Images grouped by the page they appear on: blog featured images + portfolio photos. */
export async function imageSitemap(): Promise<ImageSitemapEntry[]> {
  const out: ImageSitemapEntry[] = [];

  // Blog posts with a featured image.
  try {
    const { posts } = await getPosts({ perPage: 100 });
    for (const p of posts) {
      if (p.featuredImage?.url) out.push({ url: `${SITE_URL}/blog/${p.slug}`, images: [p.featuredImage.url] });
    }
  } catch { /* skip */ }

  // Portfolio photos grouped per professional profile (join in JS, no FK needed).
  try {
    const supabase = await createClient();
    const [{ data: profs }, { data: photos }] = await Promise.all([
      supabase
        .from("web_profiles")
        .select("user_id, slug")
        .eq("is_trade_public", true)
        .eq("is_portfolio_public", true)
        .neq("slug", null),
      supabase.from("work_photos").select("user_id, image_url"),
    ]);
    const slugByUser = new Map((profs ?? []).map((p: { user_id: string; slug: string | null }) => [p.user_id, p.slug]));
    const imagesByUser = new Map<string, string[]>();
    for (const ph of (photos ?? []) as { user_id: string; image_url: string | null }[]) {
      if (!ph.image_url) continue;
      const arr = imagesByUser.get(ph.user_id) ?? [];
      arr.push(ph.image_url);
      imagesByUser.set(ph.user_id, arr);
    }
    for (const [user, imgs] of imagesByUser) {
      const slug = slugByUser.get(user);
      if (slug && imgs.length) out.push({ url: `${SITE_URL}/meseriasi/profil/${slug}`, images: imgs });
    }
  } catch { /* skip */ }

  return out;
}

/** Videos embedded in blog post content (YouTube / Vimeo iframes or <video> tags). */
export async function videoSitemap(): Promise<VideoSitemapEntry[]> {
  const out: VideoSitemapEntry[] = [];
  try {
    const { posts } = await getPosts({ perPage: 100 });
    for (const p of posts) {
      const html = p.content || "";
      const videos: VideoSitemapEntry["videos"] = [];

      // YouTube / Vimeo iframes.
      const iframeSrcs = [...html.matchAll(/<iframe[^>]+src=["']([^"']+)["']/gi)].map((m) => m[1]);
      for (const src of iframeSrcs) {
        const yt = src.match(/(?:youtube(?:-nocookie)?\.com\/embed\/|youtu\.be\/)([\w-]{6,})/i);
        const vm = src.match(/player\.vimeo\.com\/video\/(\d+)/i);
        const id = yt?.[1];
        if (id) {
          videos.push({
            thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
            title: p.title,
            description: p.excerpt || p.title,
            playerUrl: `https://www.youtube.com/embed/${id}`,
          });
        } else if (vm) {
          videos.push({ thumbnail: p.featuredImage?.url || "", title: p.title, description: p.excerpt || p.title, playerUrl: src });
        }
      }

      // Self-hosted <video> with <source src> or src attribute.
      const videoSrcs = [...html.matchAll(/<video[^>]*\ssrc=["']([^"']+)["']/gi)].map((m) => m[1]);
      for (const src of videoSrcs) {
        videos.push({ thumbnail: p.featuredImage?.url || "", title: p.title, description: p.excerpt || p.title, contentUrl: src });
      }

      if (videos.length) out.push({ url: `${SITE_URL}/blog/${p.slug}`, videos });
    }
  } catch { /* skip */ }
  return out;
}
