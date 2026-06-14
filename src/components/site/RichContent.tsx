import { Fragment } from "react";
import Link from "next/link";
import { SearchFilters } from "@/components/site/SearchFilters";
import { INDEX_TRADES } from "@/lib/trades";

/**
 * Renders WordPress HTML content while expanding inline shortcodes into real
 * React components. Authors drop a token like `[search]` anywhere in a post's
 * Gutenberg body (or a Page's content) and it renders as the live widget;
 * everything else is emitted as-is. Unknown shortcodes are left untouched.
 *
 * WordPress outputs unregistered shortcodes verbatim in `content.rendered`, so
 * `[search]` reaches us as literal text (often wrapped by the editor in its own
 * `<p>`, which we consume so we don't nest a widget inside a paragraph).
 */

type ShortcodeRenderer = (attrs: Record<string, string>) => React.ReactNode;

const SHORTCODES: Record<string, ShortcodeRenderer> = {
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

// `<p>[name attrs]</p>` (its own paragraph) OR a bare `[name attrs]` inline.
const SHORTCODE_RE = /<p>\s*\[(\w+)([^\]]*)\]\s*<\/p>|\[(\w+)([^\]]*)\]/gi;

function parseAttrs(raw: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  // Accept straight and curly quotes — WordPress' wptexturize turns " into “ ”.
  for (const m of raw.matchAll(/(\w+)\s*=\s*["'“”‘’]([^"'“”‘’]*)["'“”‘’]/g)) attrs[m[1]] = m[2];
  return attrs;
}

export function RichContent({ html, className }: { html: string; className?: string }) {
  const nodes: React.ReactNode[] = [];
  let last = 0;
  let i = 0;

  for (const m of html.matchAll(SHORTCODE_RE)) {
    const name = (m[1] ?? m[3]).toLowerCase();
    const renderer = SHORTCODES[name];
    if (!renderer) continue; // unknown shortcode: leave it in the HTML untouched

    const start = m.index;
    const before = html.slice(last, start);
    if (before) nodes.push(<div key={`h${i}`} dangerouslySetInnerHTML={{ __html: before }} />);
    nodes.push(<Fragment key={`s${i}`}>{renderer(parseAttrs(m[2] ?? m[4] ?? ""))}</Fragment>);
    last = start + m[0].length;
    i++;
  }

  // No shortcodes matched: render the content in a single pass (common case).
  if (i === 0) return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;

  const rest = html.slice(last);
  if (rest) nodes.push(<div key="hlast" dangerouslySetInnerHTML={{ __html: rest }} />);

  return <div className={className}>{nodes}</div>;
}
