import type { MetadataRoute } from "next";
import { getRobotsConfig } from "@/lib/seo-data";

const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL ?? "https://www.handyflow.ro").replace(/\/$/, "");

const DEFAULT_DISALLOW = ["/dashboard", "/api/", "/auth/", "/onboarding", "/cauta"];

export default async function robots(): Promise<MetadataRoute.Robots> {
  const cfg = await getRobotsConfig();
  return {
    rules: {
      userAgent: "*",
      allow: cfg?.robots_allow ?? "/",
      disallow: cfg?.robots_disallow ?? DEFAULT_DISALLOW,
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
