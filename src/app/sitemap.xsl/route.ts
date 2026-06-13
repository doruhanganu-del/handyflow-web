// Serves the sitemap stylesheet with an explicit text/xsl content-type so browsers
// reliably apply it (a public/*.xsl file's content-type is host-dependent).
const XSL = `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
  xmlns:s="http://www.sitemaps.org/schemas/sitemap/0.9">
  <xsl:output method="html" version="1.0" encoding="UTF-8" indent="yes"/>
  <xsl:template match="/">
    <html lang="ro">
      <head>
        <meta charset="utf-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <meta name="robots" content="noindex"/>
        <title>HandyFlow — Sitemap</title>
        <style>
          :root{--blue:#2563eb}
          *{box-sizing:border-box}
          body{font-family:Inter,-apple-system,Segoe UI,Arial,sans-serif;margin:0;background:#f8fafc;color:#0f172a}
          .wrap{max-width:1000px;margin:0 auto;padding:32px 20px}
          header{display:flex;align-items:center;gap:12px;margin-bottom:6px}
          header img{height:38px;width:auto;border-radius:8px}
          header .brand{font-size:22px;font-weight:800;color:var(--blue)}
          h1{font-size:19px;margin:18px 0 2px}
          .sub{color:#64748b;font-size:13px;margin-bottom:18px}
          table{width:100%;border-collapse:collapse;background:#fff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden}
          th,td{text-align:left;padding:11px 16px;font-size:14px;border-bottom:1px solid #eef2f7}
          th{background:#f1f5f9;color:#334155;font-weight:600}
          tr:last-child td{border-bottom:0}
          tr:hover td{background:#f8fafc}
          a{color:var(--blue);text-decoration:none;word-break:break-all}
          a:hover{text-decoration:underline}
          .num{color:#94a3b8;width:50px}
          .right{text-align:right;color:#64748b;white-space:nowrap}
          footer{margin-top:18px;color:#94a3b8;font-size:12px}
        </style>
      </head>
      <body>
        <div class="wrap">
          <header>
            <img src="/handyflow-logo.png" alt="HandyFlow"/>
            <span class="brand">HandyFlow</span>
          </header>

          <xsl:if test="s:sitemapindex">
            <h1>Index sitemap</h1>
            <div class="sub"><xsl:value-of select="count(s:sitemapindex/s:sitemap)"/> sitemap-uri în acest index.</div>
            <table>
              <tr><th class="num">#</th><th>Sitemap</th><th class="right">Ultima modificare</th></tr>
              <xsl:for-each select="s:sitemapindex/s:sitemap">
                <tr>
                  <td class="num"><xsl:value-of select="position()"/></td>
                  <td><a href="{s:loc}"><xsl:value-of select="s:loc"/></a></td>
                  <td class="right"><xsl:value-of select="substring(s:lastmod,1,10)"/></td>
                </tr>
              </xsl:for-each>
            </table>
          </xsl:if>

          <xsl:if test="s:urlset">
            <h1>URL-uri</h1>
            <div class="sub"><xsl:value-of select="count(s:urlset/s:url)"/> adrese în acest sitemap.</div>
            <table>
              <tr><th class="num">#</th><th>URL</th><th class="right">Prioritate</th><th class="right">Ultima modificare</th></tr>
              <xsl:for-each select="s:urlset/s:url">
                <tr>
                  <td class="num"><xsl:value-of select="position()"/></td>
                  <td><a href="{s:loc}"><xsl:value-of select="s:loc"/></a></td>
                  <td class="right"><xsl:value-of select="s:priority"/></td>
                  <td class="right"><xsl:value-of select="substring(s:lastmod,1,10)"/></td>
                </tr>
              </xsl:for-each>
            </table>
          </xsl:if>

          <footer>Generat automat · <a href="/">handyflow.ro</a></footer>
        </div>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>`;

export async function GET() {
  return new Response(XSL, {
    headers: {
      "Content-Type": "text/xsl; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
