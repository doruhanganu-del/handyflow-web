import { createClient } from "@/lib/supabase/server";
import { getPageAcf } from "@/lib/wordpress";

export type BlockType = "faq" | "richtext" | "cta";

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

export interface PageBlock {
  id: string;
  path: string;
  position: number;
  type: BlockType;
  data: FaqData | RichtextData | CtaData;
  enabled: boolean;
}

/**
 * Editable content blocks for a page path, ordered by position.
 *
 * Primary source: WordPress (ACF repeater `blocks` on a Page whose slug follows
 * the `blocks-<path>` convention, e.g. "/" -> "blocks-home"). Falls back to the
 * Supabase `page_blocks` table when WordPress has nothing for that path, so the
 * site keeps working before/independently of the ACF setup.
 * Returns [] on any failure so pages never break.
 */
export async function getPageBlocks(path: string): Promise<PageBlock[]> {
  const fromWp = await getWordpressBlocks(path);
  if (fromWp.length > 0) return fromWp;
  return getSupabaseBlocks(path);
}

/* ---------------------------------- WordPress (ACF) --------------------------------- */

/** "/" -> "blocks-home", "/meseriasi/electrician" -> "blocks-meseriasi-electrician". */
function pathToWpSlug(path: string): string {
  const p = path.replace(/^\/+|\/+$/g, "");
  return p === "" ? "blocks-home" : `blocks-${p.replace(/\//g, "-")}`;
}

function str(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

/** FAQ items from either a nested `faq_items` repeater or a `faq` textarea ("Q | A" per line). */
function parseFaqItems(row: Record<string, unknown>): { q: string; a: string }[] {
  const nested = row.faq_items;
  if (Array.isArray(nested)) {
    return nested
      .map((x) => {
        const o = (x ?? {}) as Record<string, unknown>;
        return { q: str(o.q), a: str(o.a) };
      })
      .filter((x) => x.q && x.a);
  }
  const text = str(row.faq);
  if (!text) return [];
  return text
    .split(/\r?\n/)
    .map((line) => {
      const i = line.indexOf("|");
      if (i < 0) return null;
      return { q: line.slice(0, i).trim(), a: line.slice(i + 1).trim() };
    })
    .filter((x): x is { q: string; a: string } => !!x && !!x.q && !!x.a);
}

async function getWordpressBlocks(path: string): Promise<PageBlock[]> {
  const acf = await getPageAcf(pathToWpSlug(path));
  const rows = acf && Array.isArray(acf.blocks) ? (acf.blocks as Record<string, unknown>[]) : [];
  const out: PageBlock[] = [];

  rows.forEach((row, i) => {
    const type = str(row.type);
    const title = str(row.title) || undefined;
    const base = { id: `wp-${i}`, path, position: i, enabled: true };

    if (type === "faq") {
      const items = parseFaqItems(row);
      if (items.length) out.push({ ...base, type: "faq", data: { title, items } });
    } else if (type === "richtext") {
      const html = str(row.body);
      if (html) out.push({ ...base, type: "richtext", data: { title, html } });
    } else if (type === "cta") {
      const button_label = str(row.cta_label);
      const button_href = str(row.cta_href);
      if (button_label && button_href) {
        out.push({ ...base, type: "cta", data: { title, text: str(row.body) || undefined, button_label, button_href } });
      }
    }
  });

  return out;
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
