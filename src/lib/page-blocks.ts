import { createClient } from "@/lib/supabase/server";
import { getPageAcf, getPostAcf } from "@/lib/wordpress";

export type BlockType = "faq" | "richtext" | "cta" | "versus";

export interface FaqData {
  title?: string;
  items: { q: string; a: string }[];
}
export interface RichtextData {
  title?: string;
  html: string;
}
export interface CtaData {
  title?: string;
  text?: string;
  button_label: string;
  button_href: string;
}
export interface VersusData {
  title?: string;
  left_header: string;
  right_header: string;
  rows: { left: string; right: string }[];
}

export interface PageBlock {
  id: string;
  path: string;
  position: number;
  type: BlockType;
  data: FaqData | RichtextData | CtaData | VersusData;
  enabled: boolean;
}

/**
 * Editable content blocks for a page path, ordered by position.
 *
 * Primary source: WordPress (a single ACF **Textarea** field `content_blocks`
 * on the Page whose slug equals the route, e.g. "/meseriasi" -> "meseriasi",
 * "/" -> "home"). The same page can also hold normal Gutenberg text content; the
 * ACF field just sits below it. The textarea holds a simple block syntax (see
 * parseBlockSyntax). Works on the FREE ACF tier — no Repeater/Flexible Content.
 * Falls back to the Supabase `page_blocks` table when WordPress has nothing.
 * Returns [] on any failure so pages never break.
 */
export async function getPageBlocks(path: string): Promise<PageBlock[]> {
  const fromWp = await getWordpressBlocks(path);
  if (fromWp.length > 0) return fromWp;
  return getSupabaseBlocks(path);
}

/**
 * Editable content blocks for a single blog post, read from the same
 * `content_blocks` ACF textarea but on the Post (not a Page). Lets articles
 * carry [faq]/[versus]/[cta]/[richtext] blocks below their body.
 */
export async function getPostBlocks(slug: string): Promise<PageBlock[]> {
  const acf = await getPostAcf(slug);
  const raw = acf?.content_blocks;
  if (typeof raw !== "string" || !raw.trim()) return [];
  return parseBlockSyntax(`/blog/${slug}`, raw);
}

/* ---------------------------------- WordPress (ACF free) --------------------------------- */

/** Route -> WP page slug: "/" -> "home", "/meseriasi" -> "meseriasi",
 *  "/meseriasi/electrician" -> "meseriasi-electrician". */
function pathToWpSlug(path: string): string {
  const p = path.replace(/^\/+|\/+$/g, "");
  return p === "" ? "home" : p.replace(/\//g, "-");
}

/** Split a line on its first "|" into [left, right] (both trimmed). */
function splitPipe(line: string): [string, string] {
  const i = line.indexOf("|");
  if (i < 0) return [line.trim(), ""];
  return [line.slice(0, i).trim(), line.slice(i + 1).trim()];
}

/**
 * Parse the block syntax from a single textarea. Each block opens with a line
 * `[type] Optional title`; following lines (until the next `[type]`) are its body.
 *
 *   [faq] Întrebări frecvente
 *   Cât costă? | Listarea e gratuită.
 *
 *   [versus] HandyFlow vs alții
 *   HandyFlow | Alte platforme        <- first row = column headers
 *   Gratuit de bază | Comision mare
 *
 *   [cta] Ești meseriaș?
 *   text: Listează-te gratuit.
 *   button: Înscrie-te | /profesionisti
 *
 *   [richtext] Despre noi
 *   <p>HTML aici.</p>
 */
export function parseBlockSyntax(path: string, text: string): PageBlock[] {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const out: PageBlock[] = [];
  let cur: { type: string; title: string; body: string[] } | null = null;

  const flush = () => {
    if (!cur) return;
    const block = buildBlock(path, out.length, cur.type, cur.title, cur.body);
    if (block) out.push(block);
    cur = null;
  };

  for (const line of lines) {
    const m = line.match(/^\s*\[(\w+)\]\s*(.*)$/);
    if (m) {
      flush();
      cur = { type: m[1].toLowerCase(), title: m[2].trim(), body: [] };
    } else if (cur) {
      cur.body.push(line);
    }
  }
  flush();
  return out;
}

function buildBlock(
  path: string,
  i: number,
  type: string,
  rawTitle: string,
  body: string[]
): PageBlock | null {
  const title = rawTitle || undefined;
  const base = { id: `wp-${i}`, path, position: i, enabled: true };
  const nonEmpty = body.map((l) => l.trim()).filter(Boolean);

  if (type === "faq") {
    const items = nonEmpty
      .map((l) => splitPipe(l))
      .filter(([q, a]) => q && a)
      .map(([q, a]) => ({ q, a }));
    return items.length ? { ...base, type: "faq", data: { title, items } } : null;
  }

  if (type === "richtext") {
    const html = body.join("\n").trim();
    return html ? { ...base, type: "richtext", data: { title, html } } : null;
  }

  if (type === "cta") {
    let text: string | undefined;
    let button_label = "";
    let button_href = "";
    for (const l of nonEmpty) {
      if (/^text:/i.test(l)) text = l.replace(/^text:/i, "").trim() || undefined;
      else if (/^button:/i.test(l)) {
        const [label, href] = splitPipe(l.replace(/^button:/i, "").trim());
        button_label = label;
        button_href = href;
      }
    }
    return button_label && button_href
      ? { ...base, type: "cta", data: { title, text, button_label, button_href } }
      : null;
  }

  if (type === "versus") {
    const rows = nonEmpty.map((l) => splitPipe(l));
    if (rows.length < 2) return null;
    const [left_header, right_header] = rows[0];
    const dataRows = rows.slice(1).map(([left, right]) => ({ left, right })).filter((r) => r.left || r.right);
    return dataRows.length
      ? { ...base, type: "versus", data: { title, left_header, right_header, rows: dataRows } }
      : null;
  }

  return null;
}

async function getWordpressBlocks(path: string): Promise<PageBlock[]> {
  const acf = await getPageAcf(pathToWpSlug(path));
  const raw = acf?.content_blocks;
  if (typeof raw !== "string" || !raw.trim()) return [];
  return parseBlockSyntax(path, raw);
}

/* ----------------------------------- Supabase ----------------------------------- */

async function getSupabaseBlocks(path: string): Promise<PageBlock[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("page_blocks")
      .select("id, path, position, type, data, enabled")
      .eq("path", path)
      .eq("enabled", true)
      .order("position", { ascending: true });
    if (error) return [];
    return (data ?? []) as PageBlock[];
  } catch {
    return [];
  }
}
