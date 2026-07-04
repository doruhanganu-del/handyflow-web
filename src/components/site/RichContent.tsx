import { Fragment } from "react";
import Link from "next/link";
import { SearchFilters } from "@/components/site/SearchFilters";
import { BlockList } from "@/components/site/PageBlocks";
import { parseBlockSyntax } from "@/lib/page-blocks";
import { INDEX_TRADES } from "@/lib/trades";

/**
 * Renders WordPress HTML content while expanding shortcodes into real React
 * components at their position in the text; everything else is emitted as-is.
 *
 * Two flavours:
 *  - Inline single-token shortcodes: `[search]`, `[cta ...attrs]`.
 *  - Multi-line block shortcodes: `[faq]` / `[versus]` / `[cta]`, written across
 *    several lines (best authored in a Gutenberg "Shortcode" block). These reuse
 *    the same parser and renderer as the ACF content blocks, so the full block
 *    vocabulary works from Gutenberg with no ACF field required.
 *
 * WordPress outputs unregistered shortcodes verbatim in `content.rendered`, so
 * the bracket text reaches us intact. Standalone shortcodes are often wrapped by
 * the editor in their own `<p>`, which we consume so we don't nest a block in a
 * paragraph.
 */

type ShortcodeRenderer = (attrs: Record<string, string>) => React.ReactNode;

const INLINE_SHORTCODES: Record<string, ShortcodeRenderer> = {
  search: () => (
    <div className="not-prose my-8">
      <SearchFilters allTrades={INDEX_TRADES} />
    </div>
  ),

  // [cta title="..." text="..." button="Începe gratuit" href="/auth/register"]
  cta: (a) => {
    const label = a.button || a.label;
    const href = a.href;
    if (!label || !href) return null; // needs at least a button + destination
    return (
      <section className="not-prose my-8 rounded-2xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 p-8 text-center">
        {a.title && (
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{a.title}</h2>
        )}
        {a.text && <p className="text-gray-600 dark:text-gray-300 mb-5">{a.text}</p>}
        <Link
          href={href}
          className="inline-flex items-center justify-center min-h-[44px] px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
        >
          {label}
        </Link>
      </section>
    );
  },
};

/**
 * Shortcode matcher, alternatives tried in order:
 *  1. `<p>[faq|versus|cta] title</p>` + following `X | Y` row paragraphs — what
 *     Gutenberg emits when each line is its own paragraph block.
 *  2. `[faq|versus|cta] ...body...` raw (e.g. a single Shortcode block).
 *  3. `<p>[name attrs]</p>` — a standalone inline shortcode.
 *  4. `[name attrs]` — an inline shortcode within text.
 * Row paragraphs may contain inline tags (links/bold); we strip them later.
 * The bare `[cta]` block form (attrs on following `text:` / `button:` lines) is
 * matched here; the inline `[cta title="…" button="…" href="…"]` form has a
 * space after the name so it falls through to the inline alternatives instead.
 */
const SHORTCODE_RE =
  /<p[^>]*>\s*\[(faq|versus|cta)\]([^<]*)<\/p>((?:\s*<p[^>]*>(?!\s*\[)(?:(?!<\/p>)[\s\S])*?\|(?:(?!<\/p>)[\s\S])*?<\/p>)*)|\[(faq|versus|cta)\]([^[<]*)|<p[^>]*>\s*\[(\w+)([^\]]*)\]\s*<\/p>|\[(\w+)([^\]]*)\]/gi;

/** Decode the HTML entities WordPress emits (esp. &#8221; for curly quotes). */
function decodeEntities(s: string): string {
  return s
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&nbsp;/gi, " ")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&amp;/gi, "&");
}

function parseAttrs(raw: string): Record<string, string> {
  // In a normal paragraph WordPress mangles shortcode attributes: it curls the
  // quotes into entities (&#8221;) and auto-links/bolds words into <a>/<strong>
  // tags. Strip injected tags, then decode entities, before reading attrs.
  const clean = decodeEntities(raw.replace(/<[^>]+>/g, ""));
  const attrs: Record<string, string> = {};
  // Accept straight and curly quotes of every flavour.
  for (const m of clean.matchAll(/(\w+)\s*=\s*["'“”„‟«»‘’]([^"'“”„‟«»‘’]*)["'“”„‟«»‘’]/g)) attrs[m[1]] = m[2];
  return attrs;
}

export function RichContent({ html, className }: { html: string; className?: string }) {
  // Gutenberg paragraphs use <br> for soft line breaks; normalize to newlines so
  // multi-line [faq]/[versus] bodies survive when written in a paragraph block.
  const src = html.replace(/<br\s*\/?>/gi, "\n");

  const nodes: React.ReactNode[] = [];
  let last = 0;
  let i = 0;

  for (const m of src.matchAll(SHORTCODE_RE)) {
    const blockName = (m[1] ?? m[4])?.toLowerCase();
    const inlineName = (m[6] ?? m[8])?.toLowerCase();

    let rendered: React.ReactNode = null;
    if (blockName) {
      // Rebuild the canonical block text ("[type] title\n row\n row…") and reuse
      // the shared ACF parser + renderer (FAQ accordion + JSON-LD, versus table).
      let body: string;
      if (m[1]) {
        // Paragraph-per-line form: title in m[2], the `X | Y` rows in m[3].
        const rows = [...(m[3] ?? "").matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map((x) => x[1].replace(/<[^>]+>/g, ""));
        body = decodeEntities([m[2] ?? "", ...rows].join("\n"));
      } else {
        body = decodeEntities(m[5] ?? "");
      }
      const blocks = parseBlockSyntax("/inline", `[${blockName}]${body}`);
      if (blocks.length) {
        rendered = <BlockList blocks={blocks} className="not-prose my-8 flex flex-col gap-10" />;
      }
    } else if (inlineName) {
      const renderer = INLINE_SHORTCODES[inlineName];
      if (renderer) rendered = renderer(parseAttrs(m[7] ?? m[9] ?? ""));
    }

    if (rendered == null) continue; // unknown/invalid: leave the text in place

    const before = src.slice(last, m.index);
    if (before) nodes.push(<div key={`h${i}`} dangerouslySetInnerHTML={{ __html: before }} />);
    nodes.push(<Fragment key={`s${i}`}>{rendered}</Fragment>);
    last = m.index + m[0].length;
    i++;
  }

  // Nothing expanded: render the content in a single pass (common case).
  if (i === 0) return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;

  const rest = src.slice(last);
  if (rest) nodes.push(<div key="hlast" dangerouslySetInnerHTML={{ __html: rest }} />);

  return <div className={className}>{nodes}</div>;
}
