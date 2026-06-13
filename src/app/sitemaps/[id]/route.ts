import { sitemapEntries, imageSitemap, videoSitemap } from "@/lib/sitemap-data";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function xmlResponse(body: string): Response {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>
${body}`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}

// Child sitemap at /sitemaps/<id>.xml.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cleanId = id.replace(/\.xml$/, "");

  if (cleanId === "images") {
    const entries = await imageSitemap();
    const urls = entries
      .map((e) => {
        const imgs = e.images.map((src) => `    <image:image><image:loc>${esc(src)}</image:loc></image:image>`).join("\n");
        return `  <url>\n    <loc>${esc(e.url)}</loc>\n${imgs}\n  </url>`;
      })
      .join("\n");
    return xmlResponse(
      `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>`
    );
  }

  if (cleanId === "videos") {
    const entries = await videoSitemap();
    const urls = entries
      .map((e) => {
        const vids = e.videos
          .map((v) => {
            const loc = v.contentUrl
              ? `<video:content_loc>${esc(v.contentUrl)}</video:content_loc>`
              : v.playerUrl
                ? `<video:player_loc>${esc(v.playerUrl)}</video:player_loc>`
                : "";
            return `    <video:video><video:thumbnail_loc>${esc(v.thumbnail)}</video:thumbnail_loc><video:title>${esc(v.title)}</video:title><video:description>${esc(v.description)}</video:description>${loc}</video:video>`;
          })
          .join("\n");
        return `  <url>\n    <loc>${esc(e.url)}</loc>\n${vids}\n  </url>`;
      })
      .join("\n");
    return xmlResponse(
      `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n${urls}\n</urlset>`
    );
  }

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
  return xmlResponse(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`);
}
