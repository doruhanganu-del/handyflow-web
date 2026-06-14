import { Fragment } from "react";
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
};

// `<p>[name attrs]</p>` (its own paragraph) OR a bare `[name attrs]` inline.
const SHORTCODE_RE = /<p>\s*\[(\w+)([^\]]*)\]\s*<\/p>|\[(\w+)([^\]]*)\]/gi;

function parseAttrs(raw: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  for (const m of raw.matchAll(/(\w+)=["']([^"']*)["']/g)) attrs[m[1]] = m[2];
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
