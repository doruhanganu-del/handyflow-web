import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";

export interface SeoMeta {
  title?: string | null;
  description?: string | null;
  og_image?: string | null;
  noindex?: boolean | null;
}

/** Per-page SEO override from the editable `seo_meta` table (by exact path). */
export async function getSeoMeta(path: string): Promise<SeoMeta | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("seo_meta")
      .select("title, description, og_image, noindex")
      .eq("path", path)
      .maybeSingle();
    return (data as SeoMeta | null) ?? null;
  } catch {
    return null;
  }
}

/** Merge a DB SEO override (if any) over a page's default Metadata. */
export async function withSeoOverride(path: string, base: Metadata): Promise<Metadata> {
  const o = await getSeoMeta(path);
  if (!o) return base;
  const meta: Metadata = { ...base };
  if (o.title) meta.title = o.title;
  if (o.description) meta.description = o.description;
  if (o.noindex) meta.robots = { index: false, follow: true };
  if (o.og_image) meta.openGraph = { ...(base.openGraph ?? {}), images: [{ url: o.og_image }] };
  return meta;
}

export interface RobotsConfig {
  robots_allow: string;
  robots_disallow: string[];
}

/** Editable robots.txt config from the `site_settings` singleton. */
export async function getRobotsConfig(): Promise<RobotsConfig | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("site_settings")
      .select("robots_allow, robots_disallow")
      .eq("id", 1)
      .maybeSingle();
    return (data as RobotsConfig | null) ?? null;
  } catch {
    return null;
  }
}
