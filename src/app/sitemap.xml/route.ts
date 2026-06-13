import { SITE_URL, SITEMAP_IDS } from "@/lib/sitemap-data";

// Sitemap index at /sitemap.xml -> lists the child sitemaps at /sitemaps/<id>.xml.
// Includes an XSL stylesheet so it renders nicely (with the HandyFlow logo) in a browser.
export async function GET() {
  const lastmod = new Date().toISOString();
  const items = SITEMAP_IDS.map(
    (id) => `  <sitemap><loc>${SITE_URL}/sitemaps/${id}.xml</loc><lastmod>${lastmod}</lastmod></sitemap>`
  ).join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${items}
</sitemapindex>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
