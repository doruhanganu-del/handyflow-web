import { createClient } from "@/lib/supabase/server";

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
 * Editable content blocks for a given page path, ordered by `position`.
 * Rows are managed from the Supabase Table Editor (table `page_blocks`).
 * Returns [] on any failure so pages never break.
 */
export async function getPageBlocks(path: string): Promise<PageBlock[]> {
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
