import { sitemapEntries } from "@/lib/sitemap-data";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// Child sitemap at /sitemaps/<id>.xml (id = main | trades | locations | profiles | blog).
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cleanId = id.replace(/\.xml$/, "");
  const entries = await sitemapEntries(cleanId);

  const urls = entries
    .map((e) => {
      const lm = e.lastModified
        ? `<lastmod>${(e.lastModified instanceof Date ? e.lastModified : new Date(e.lastModified)).toISOString()}</lastmod>`
        : "";
      const cf = e.changeFrequency ? `<changefreq>${e.changeFrequency}</changefreq>` : "";
      const pr = e.priority != null ? `<priority>${e.priority}</priority>` : "";
      return `  <url><loc>${esc(e.url)}</loc>${lm}${cf}${pr}</url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
